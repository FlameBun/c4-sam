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

        // 1. Delete existing classes for the term before importing new schedule
        const deletedResult = await this.deleteClassSchedule(classes[0].term);
        if (!deletedResult.success) 
            return deletedResult;

        // 2. Insert or update classes into the database using upsert for efficiency
        const session = await mongoose.startSession();
        try {
            await session.withTransaction(async () => {
                const buffer = [];
                const MAX_BATCH_SIZE = 500;

                // 3. Prepare bulk write operations
                for (const cls of classes) {
                    buffer.push({
                        insertOne: {
                            document: cls
                        }
                    });

                    // 4. Execute bulk write operations in batches
                    if (buffer.length >= MAX_BATCH_SIZE) {
                        const batch = buffer.splice(0, MAX_BATCH_SIZE);
                        await ClassModel.bulkWrite(batch, { session });
                    }
                }

                // 5. Execute remaining bulk write operations
                while (buffer.length > 0) {
                    const batch = buffer.splice(0, MAX_BATCH_SIZE);
                    await ClassModel.bulkWrite(batch, { session });
                }
            });

            return {
                success: true,
                code: 200,
                message: ShareMessages.SUCCESS
            };
        } catch (error) {
            console.error('Error importing class schedule:', error);
            return {
                success: false,
                code: 500,
                message: ShareMessages.DATABASE_ERROR
            };
        } finally {
            session.endSession();
        }
    }

    /**
     * Deletes the class schedule for a specific term.
     * @param {Object} term The term object containing semester, semesterOrder, and year
     * @returns {Promise<Object>} Result of the delete operation
     */
    static async deleteClassSchedule(term) {
        const session = await mongoose.startSession();
        try {
            await session.withTransaction(async () => {
                await ClassModel.deleteMany({
                    'term.semester': term.semester,
                    'term.semesterOrder': term.semesterOrder,
                    'term.year': term.year
                }).exec();
            });
            return {
                success: true,
                code: 200,
                message: ShareMessages.SUCCESS
            };
        }
        catch (error) {
            console.error('Error deleting class schedule:', error);
            return {
                success: false,
                code: 500,
                message: ShareMessages.DATABASE_ERROR
            };
        } finally {
            session.endSession();
        }
    }

    /**
     * Searches for classes based on the provided filters and pagination options.
     * @param {Object} filters - The filters to apply to the search.
     * @param {number} page - The page number to retrieve (default is 1).
     * @param {number} pageSize - The number of results per page (default is 10).
     * @returns {Promise<Object>} The search results, including the classes and total count.
     */
    static async searchClasses(filters, page = 1, pageSize = 10) {
        const skip = (page - 1) * pageSize;

        // Pipeline to produce paged grouped course objects with nested labs under each lecture section
        const groupsPipeline = [
            { $match: filters },

            // Keep a stable order before grouping so sections array is reasonably ordered.
            // Adjust term sort direction if you want newest-first etc.
            {
                $sort: {
                    "course.subject": 1,
                    "course.courseNum": 1,
                    "term.year": -1,
                    "term.semesterOrder": -1,
                    "component": 1,
                    "section": 1
                }
            },

            // Group by course subject + courseNum, accumulate all class documents for that course
            {
                $group: {
                    _id: { subject: "$course.subject", courseNum: "$course.courseNum" },
                    sectionsAll: { $push: "$$ROOT" }
                }
            },

            // Order the groups (courses)
            {
                $sort: { "_id.subject": 1, "_id.courseNum": 1 }
            },

            // Pagination at group (course) level
            { $skip: skip },
            { $limit: pageSize },

            // Build lectures and labs arrays from the collected sections
            {
                $project: {
                    _id: 0,
                    subject: "$_id.subject",
                    courseNum: "$_id.courseNum",
                    sectionsAll: 1,
                    lectures: {
                        $filter: {
                            input: "$sectionsAll",
                            as: "s",
                            cond: {
                                $or: [
                                    { $eq: ["$$s.parentClassSection", null] },
                                    { $eq: ["$$s.parentClassSection", ""] }
                                ]
                            }
                        }
                    },
                    labs: {
                        $filter: {
                            input: "$sectionsAll",
                            as: "s",
                            cond: {
                                $and: [
                                    { $ne: ["$$s.parentClassSection", null] },
                                    { $ne: ["$$s.parentClassSection", ""] }
                                ]
                            }
                        }
                    }
                }
            },

            // Map each lecture to the final shape and attach matching labs
            {
                $project: {
                    subject: 1,
                    courseNum: 1,
                    sections: {
                        $map: {
                            input: "$lectures",
                            as: "lec",
                            in: {
                                term: "$$lec.term",
                                classNum: "$$lec.classNum",
                                component: "$$lec.component",
                                section: "$$lec.section",
                                parentClassSection: "$$lec.parentClassSection",
                                hasLab: "$$lec.hasLab",
                                days: "$$lec.days",
                                startTime: "$$lec.startTime",
                                endTime: "$$lec.endTime",
                                startDate: "$$lec.startDate",
                                endDate: "$$lec.endDate",
                                location: "$$lec.location",
                                instructors: "$$lec.instructors",
                                enrolledStudents: "$$lec.enrolledStudents",
                                enrolledCapacity: "$$lec.enrolledCapacity",
                                waitlist: "$$lec.waitlist",
                                waitlistCapacity: "$$lec.waitlistCapacity",
                                // nested labs matching this lecture's section
                                associatedSections: {
                                    $filter: {
                                        input: "$labs",
                                        as: "lab",
                                        cond: { $eq: ["$$lab.parentClassSection", "$$lec.section"] }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        ];

        // // Pipeline to count distinct course groups (subject + courseNum)
        // const countPipeline = [
        //     { $match: filters },
        //     {
        //         $group: {
        //             _id: { subject: "$course.subject", courseNum: "$course.courseNum" }
        //         }
        //     },
        //     { $count: "total" }
        // ];

        // const [classesGrouped, countResult] = await Promise.all([
        //     ClassModel.aggregate(groupsPipeline).exec(),
        //     ClassModel.aggregate(countPipeline).exec()
        // ]);

        // const total = (countResult && countResult.length > 0) ? countResult[0].total : 0;

        // return [classesGrouped, total];

        try {
            const classesGrouped = await ClassModel.aggregate(groupsPipeline).exec();
            return {
                success: true,
                code: 200,
                message: ShareMessages.SUCCESS,
                data: classesGrouped
            }
        } catch (error) {
            console.error('Error getting classes grouped:', error);
            return {
                success: false,
                code: 500,
                message: ShareMessages.DATABASE_ERROR
            };
        }
    }

    /**
     * Gets a class by its class number for a specific term.
     * @param {Object} term The term object containing semester, semesterOrder, and year 
     * @param {number} classNum Class number
     * @returns A Promise resolving to the class data
     */
    static async getClassByClassNum(term, classNum) {
        try {
            const classData = await ClassModel.findOne({ 
                classNum: classNum, 
                'term.semester': term.semester,
                'term.semesterOrder': term.semesterOrder,
                'term.year': term.year
            }).lean().exec();

            if (!classData) {
                return {
                    success: false,
                    code: 404,
                    message: 'Class not found'
                };
            }

            // If the class has a parentClassSection, fetch the parent class details
            if (classData.parentClassSection) {
                const parentClass = await ClassModel.findOne({ 
                    'course.subject': classData.course.subject,
                    'course.courseNum': classData.course.courseNum,
                    'term.semester': term.semester,
                    'term.semesterOrder': term.semesterOrder,
                    'term.year': term.year,
                    section: classData.parentClassSection 
                }).lean().exec();
                if (parentClass) {
                    parentClass.associatedSections = [classData];
                    return {
                        success: true,
                        code: 200,
                        message: 'Success',
                        data: [parentClass]
                    };
                }
            }

            return {
                success: true,
                code: 200,
                message: 'Success',
                data: [classData]
            };
        } catch (error) {
            console.error('Error getting class by classNum:', error);
            return {
                success: false,
                code: 500,
                message: ShareMessages.DATABASE_ERROR
            };
        }
    }

    /**
     * Edits the capacity of a class.
     * @param {string} classId Class ID 
     * @param {number} newCapacity New capacity for enrolled students
     * @returns {Promise<Object>} Result of the edit operation
     */
    static async editClassCapacity(classId, newCapacity) {
        if (!mongoose.Types.ObjectId.isValid(classId)) {
            return {
                success: false,
                code: 400,
                message: 'Invalid class ID'
            };
        }

        const session = await mongoose.startSession();
        try {
            await session.withTransaction(async () => {
                const result = await ClassModel.findByIdAndUpdate(
                    classId,
                    {
                        enrolledCapacity: newCapacity,
                        waitlistCapacity: Math.floor(newCapacity / 5)
                    },
                    { new: false }
                ).lean().exec();

                if (!result) {
                    return {
                        success: false,
                        code: 404,
                        message: 'Class not found'
                    };
                }

                return {
                    success: true,
                    code: 200,
                    message: 'Success',
                    data: result
                };
            });
        } catch (error) {
            console.error('Error editing class capacity:', error);
            return {
                success: false,
                code: 500,
                message: ShareMessages.DATABASE_ERROR
            };
        } finally {
            session.endSession();
        }
    }
}
