import { Student } from "../../models/userModel.js";
import ClassModel from "../../models/classModel.js";

/**
 * Add multiple courses to student's shopping cart
 * Request body should contain:
 * {
 *   courses: [
 *     { classId: "class_id_1", isWaiting: false },
 *     { classId: "class_id_2", isWaiting: true },
 *     ...
 *   ]
 * }
 */
export async function addToShoppingCart(req, res) {
  try {
    // TEMPORARY: For testing without auth, accept student ID from header
    const studentId = req.headers['x-test-student-id'] || req.authUser?._id;
    if (!studentId) {
      return res.status(401).json({
        message: "Unauthorized. Student ID not found.",
        data: null
      });
    }
    
    const { courses } = req.body;

    // Validate request body
    if (!courses || !Array.isArray(courses) || courses.length === 0) {
      return res.status(400).json({
        message: "Invalid request. Please provide an array of courses to add.",
        data: null
      });
    }

    // Fetch the student
    const student = await Student.findById(studentId);

    if (!student) {
      return res.status(404).json({
        message: "Student not found.",
        data: null
      });
    }

    // Array to store results for each course
    const additionResults = [];

    // Process each course to add
    for (const courseItem of courses) {
      try {
        const { classId, isWaiting = false } = courseItem;

        // Validate classId
        if (!classId) {
          additionResults.push({
            classId: null,
            success: false,
            message: "Missing classId."
          });
          continue;
        }

        // Check if class exists
        const classDoc = await ClassModel.findById(classId);

        if (!classDoc) {
          additionResults.push({
            classId: classId.toString(),
            success: false,
            message: "Class not found."
          });
          continue;
        }

        // Check if class is already in shopping cart
        const alreadyInCart = student.shoppingCart.some(
          (cartItem) => cartItem.classId.toString() === classId.toString()
        );

        if (alreadyInCart) {
          additionResults.push({
            classId: classId.toString(),
            courseInfo: classDoc.course,
            section: classDoc.section,
            success: false,
            message: "Class is already in shopping cart."
          });
          continue;
        }

        // Check if student is already enrolled in this class
        const alreadyEnrolled = classDoc.enrolledStudents.some(
          (enrolled) => enrolled.student.toString() === studentId.toString()
        );

        if (alreadyEnrolled) {
          additionResults.push({
            classId: classId.toString(),
            courseInfo: classDoc.course,
            section: classDoc.section,
            success: false,
            message: "Already enrolled in this class."
          });
          continue;
        }

        // Add to shopping cart
        student.shoppingCart.push({
          classId: classId,
          isWaiting: isWaiting
        });

        additionResults.push({
          classId: classId.toString(),
          courseInfo: classDoc.course,
          section: classDoc.section,
          isWaiting: isWaiting,
          success: true,
          message: "Successfully added to shopping cart."
        });

      } catch (courseError) {
        console.error(`Error adding course ${courseItem.classId}:`, courseError);
        additionResults.push({
          classId: courseItem.classId?.toString() || "unknown",
          success: false,
          message: "Error processing this course."
        });
      }
    }

    // Save the student document
    await student.save();

    // Count successes and failures
    const successCount = additionResults.filter(r => r.success).length;
    const failureCount = additionResults.filter(r => !r.success).length;

    return res.status(200).json({
      message: "Success",
      data: {
        additionResults,
        summary: {
          total: additionResults.length,
          successful: successCount,
          failed: failureCount
        },
        totalCartItems: student.shoppingCart.length
      }
    });

  } catch (error) {
    console.error("Error in addToShoppingCart:", error);
    return res.status(500).json({
      message: "Internal server error. Unexpected failure in adding courses to shopping cart.",
      data: null
    });
  }
}

