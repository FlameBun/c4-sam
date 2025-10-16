import mongoose from 'mongoose';
import ClassModel from '../models/classModel.js';
import ShareMessages from '../models/shareMessages.js';

export class ClassDao {
    /**
     * Import class schedule from an external source.
     * @param {Array<Object>} classes List of classes to import
     * @returns {Promise<Object>} Result of the import operation
     */
    static async importClassSchedule(classes) {
        // No class to import
        if (classes.length === 0) {
            return {
                success: true,
                code: 200,
                message: 'No classes to import'
            };
        }

        // Insert classes into the database
        const session = await mongoose.startSession();
        try {
            session.startTransaction();

            // Build bulk operations (update pipelines)
            const bulkOps = [];

            for (const cls of classes) {
                const subject = cls.course.subject;
                const courseNum = cls.course.courseNum;

                for (const newSection of cls.sections) {
                    const filter = {
                        'course.subject': subject,
                        'course.courseNum': courseNum
                    };

                    // Update pipeline:
                    // 1) $setOnInsert ensures a class doc exists
                    // 2) $set constructs the new sections array:
                    //    - if a matching section exists (same term, classNum, component, section),
                    //      map sections and replace that element with newSection
                    //    - otherwise, concat newSection into sections array
                    const updatePipeline = [
                        {
                            $setOnInsert: {
                                course: { subject, courseNum },
                                sections: []
                            }
                        },
                        {
                            $set: {
                                sections: {
                                    $let: {
                                        vars: {
                                            matched: {
                                                $filter: {
                                                input: '$sections',
                                                as: 's',
                                                cond: {
                                                    $and: [
                                                    { $eq: ['$$s.classNum', newSection.classNum] },
                                                    { $eq: ['$$s.term', newSection.term] },
                                                    { $eq: ['$$s.component', newSection.component] },
                                                    { $eq: ['$$s.section', newSection.section] }
                                                    ]
                                                }
                                                }
                                            }
                                        },
                                        in: {
                                            $cond: {
                                                if: { $gt: [{ $size: '$$matched' }, 0] },
                                                then: {
                                                    // Replace the matched element(s) with newSection, keep others as-is
                                                    $map: {
                                                        input: '$sections',
                                                        as: 's',
                                                        in: {
                                                            $cond: {
                                                                if: {
                                                                    $and: [
                                                                        { $eq: ['$$s.classNum', newSection.classNum] },
                                                                        { $eq: ['$$s.term', newSection.term] },
                                                                        { $eq: ['$$s.component', newSection.component] },
                                                                        { $eq: ['$$s.section', newSection.section] }
                                                                    ]
                                                                },
                                                                then: newSection,
                                                                else: '$$s'
                                                            }
                                                        }
                                                    }
                                                },
                                                else: {
                                                    // No match -> append (push) the new section
                                                    $concatArrays: ['$sections', [newSection]]
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    ];

                    bulkOps.push({
                        updateOne: {
                            filter,
                            update: updatePipeline,
                            upsert: true
                        }
                    });
                }
            }

            if (bulkOps.length > 0) {
                // Execute bulkWrite with unordered ops for speed. Attach session so it participates in tx.
                await ClassModel.bulkWrite(bulkOps, { ordered: false, session });
            }

            await session.commitTransaction();
        } catch (error) {
            await session.abortTransaction();
            console.error('Error importing class schedule:', error);
            return {
                success: false,
                code: 500,
                message: ShareMessages.DATABASE_ERROR
            };
        } finally {
            session.endSession();
        }

        return {
            success: true,
            code: 200,
            message: ShareMessages.SUCCESS
        };
    }
}
