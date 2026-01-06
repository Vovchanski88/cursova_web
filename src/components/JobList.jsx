import React, {useEffect, useState} from "react";
import JobCard from "./JobCard";
import {doc, getDoc} from "firebase/firestore";
import { db, auth } from "./firebase";

const JobList = ({ jobs, onApply }) => {
    const [appliedJobs, setAppliedJobs] = useState({});

    useEffect(() => {
        const checkApplications = async () => {
            if (!auth.currentUser) return;

            const statuses = {};
            for (const job of jobs) {
                const applicationId = `${job.id}_${auth.currentUser.uid}`;
                const docRef = doc(db, "users", auth.currentUser.uid, "applications", applicationId);
                const docSnap = await getDoc(docRef);
                statuses[job.id] = docSnap.exists();
            }
            setAppliedJobs(statuses);
        };

        checkApplications();
    }, [jobs]);

    return (
        <section className="job-grid">
            {jobs.length === 0 ? (
                <p>Вакансій не знайдено.</p>
            ) : (
                jobs.map((job) => (
                    <JobCard
                        key={job.id}
                        job={job}
                        onApply={onApply}
                        isApplied={appliedJobs[job.id] || false}
                    />
                ))
            )}
        </section>
    );
};

export default JobList;
