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

        // Insert or update classes into the database using upsert for efficiency
        const session = await mongoose.startSession();
        try {
            await session.withTransaction(async () => {
                const buffer = [];
                const MAX_BATCH_SIZE = 500;

                for (const cls of classes) {
                    const filter = {
                        'course.subject': cls.course.subject,
                        'course.courseNum': cls.course.courseNum,
                        'term.semester': cls.term.semester,
                        'term.semesterOrder': cls.term.semesterOrder,
                        'term.year': cls.term.year,
                        classNum: cls.classNum,
                        component: cls.component,
                        section: cls.section
                    };

                    buffer.push({
                        updateOne: {
                            filter,
                            update: { $set: cls },
                            upsert: true
                        }
                    });

                    // Execute bulk write operations in batches
                    if (buffer.length >= MAX_BATCH_SIZE) {
                        const batch = buffer.splice(0, MAX_BATCH_SIZE);
                        await ClassModel.bulkWrite(batch, { session });
                    }
                }

                // Execute remaining bulk write operations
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
     * Searches for classes based on the provided filters and pagination options.
     * @param {Object} filters - The filters to apply to the search.
     * @param {number} page - The page number to retrieve (default is 1).
     * @param {number} pageSize - The number of results per page (default is 10).
     * @returns {Promise<Object>} The search results, including the classes and total count.
     */
    static async searchClasses(filters, page = 1, pageSize = 10) {
        const [classes, total] = await Promise.all([
            ClassModel.find(filters)
              .sort({ "course.subject": 1, "course.courseNum": 1 })
              .skip((page - 1) * pageSize)
              .limit(pageSize)
              .lean()
              .exec(),
            ClassModel.countDocuments(filters),
        ]);
        return [classes, total];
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

        // if newCapacity is not a valid number, return an error
        if (typeof newCapacity !== 'number' || newCapacity <= 0) {
            return {
                success: false,
                code: 400,
                message: 'Invalid class capacity'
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
