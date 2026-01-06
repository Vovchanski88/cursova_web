const express = require('express');
const router = express.Router();
const admin = require('firebase-admin');
const { check, validationResult } = require('express-validator');

const db = admin.firestore();

// Отримання всіх заявок користувача
router.get('/:userId', async (req, res) => {
    const { limit = 10, offset = 0 } = req.query;
    const query = db.collection('users').doc(req.params.userId)
        .collection('applications')
        .orderBy('appliedDate', 'desc')
        .limit(Number(limit))
        .offset(Number(offset));
    try {
        const userId = req.params.userId;
        const applicationsRef = db.collection('users').doc(userId).collection('applications');
        const snapshot = await applicationsRef.get();

        const applications = [];
        snapshot.forEach(doc => {
            applications.push({
                id: doc.id,
                ...doc.data()
            });
        });

        res.json(applications);
    } catch (error) {
        console.error('Error getting applications:', error);
        res.status(500).send('Server error');
    }
});

// Створення нової заявки
router.get('/:userId/history', async (req, res) => {
    try {
        const userId = req.params.userId;
        const historyRef = db.collection('users').doc(userId).collection('history');
        const snapshot = await historyRef.orderBy('viewDate', 'desc').get();

        const history = [];
        snapshot.forEach(doc => {
            history.push({
                id: doc.id,
                ...doc.data()
            });
        });

        res.json(history);
    } catch (error) {
        console.error('Error getting history:', error);
        res.status(500).send('Server error');
    }
});

// Покращена валідація для заявок
router.post('/', [
    check('userId').notEmpty().withMessage('User ID is required'),
    check('jobId').notEmpty().withMessage('Job ID is required'),
    check('position').notEmpty().withMessage('Position is required'),
    check('company').notEmpty().withMessage('Company is required'),
    check('userId').custom(async (userId) => {
        const userDoc = await db.collection('users').doc(userId).get();
        if (!userDoc.exists) {
            throw new Error('User not found');
        }
    })
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { userId, jobId, position, company } = req.body;

    try {
        // Перевірка на дублікат
        const duplicateQuery = await db.collection('users').doc(userId)
            .collection('applications')
            .where('jobId', '==', jobId)
            .limit(1)
            .get();

        if (!duplicateQuery.empty) {
            return res.status(400).json({
                msg: 'Ви вже подавали заявку на цю вакансію',
                existingApplication: duplicateQuery.docs[0].data()
            });
        }

        // Додавання в історію
        await db.collection('users').doc(userId)
            .collection('history')
            .add({
                jobId,
                viewDate: admin.firestore.FieldValue.serverTimestamp()
            });

        // Створення заявки
        const newApplication = {
            userId,
            jobId,
            position,
            company,
            status: 'pending',
            appliedDate: admin.firestore.FieldValue.serverTimestamp(),
            lastUpdated: admin.firestore.FieldValue.serverTimestamp()
        };

        const docRef = await db.collection('users').doc(userId)
            .collection('applications')
            .add(newApplication);

        res.status(201).json({
            id: docRef.id,
            ...newApplication
        });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).send('Server error');
    }
});

module.exports = router;