import { Student } from "../../models/userModel.js";
import ClassModel from "../../models/classModel.js";

export async function registerClasses(req, res) {
  try {
    // TEMPORARY: For testing without auth, accept student ID from header
    const studentId = req.headers['x-test-student-id'] || req.authUser?._id;
    if (!studentId) {
      return res.status(401).json({
        message: "Unauthorized. Student ID not found.",
        data: null
      });
    }

    // Fetch the student with their shopping cart populated
    const student = await Student.findById(studentId).populate("shoppingCart.classId");

    // Validate shopping cart
    if (!student) {
      return res.status(404).json({
        message: "Student not found.",
        data: null
      });
    }

    if (!student.shoppingCart || student.shoppingCart.length === 0) {
      return res.status(400).json({
        message: "Shopping cart is empty. Add classes to your shopping cart before registering.",
        data: null
      });
    }

    // Array to store registration results for each class
    const registrationResults = [];
    
    // Arrays to track which classes to keep/remove from shopping cart
    const classesToRemoveFromCart = [];
    const classesToKeepInCart = [];

    // Attempt to register for each class in shopping cart
    for (const cartItem of student.shoppingCart) {
      try {
        // Check if class exists (should exist since we populated)
        if (!cartItem || !cartItem.classId || !cartItem.classId._id) {
          registrationResults.push({
            classId: null,
            success: false,
            message: "Invalid class in shopping cart."
          });
          continue;
        }

        const classId = cartItem.classId._id;
        const classItem = cartItem.classId;
        
        // Fetch the latest class data
        const currentClass = await ClassModel.findById(classId);

        if (!currentClass) {
          registrationResults.push({
            classId: classId.toString(),
            courseInfo: classItem.course || {},
            section: classItem.section,
            success: false,
            message: "Class no longer exists."
          });
          classesToRemoveFromCart.push(classId);
          continue;
        }

        // Check if student is already enrolled in this class
        const alreadyEnrolled = currentClass.enrolledStudents.some(
          (enrolled) => enrolled.student.toString() === studentId.toString()
        );

        if (alreadyEnrolled) {
          registrationResults.push({
            classId: classId.toString(),
            courseInfo: currentClass.course,
            section: currentClass.section,
            success: false,
            message: "Already enrolled in this class."
          });
          classesToRemoveFromCart.push(classId);
          continue;
        }

        // Check if class is full
        if (currentClass.enrolledStudents.length >= currentClass.enrolledCapacity) {
          // Calculate waitlist capacity as 20% of room capacity (enrolledCapacity)
          const calculatedWaitlistCapacity = Math.floor(currentClass.enrolledCapacity * 0.20);
          const effectiveWaitlistCapacity = Math.max(currentClass.waitlistCapacity, calculatedWaitlistCapacity);
          
          // Check if student wants to be on waitlist and if there's room
          const isWaitingEnabled = cartItem.isWaiting === true;
          const hasWaitlistRoom = currentClass.waitlist.length < effectiveWaitlistCapacity;
          
          // Check if student is already on waitlist
          const alreadyOnWaitlist = currentClass.waitlist.some(
            (waitlisted) => waitlisted.student.toString() === studentId.toString()
          );
          
          if (isWaitingEnabled && hasWaitlistRoom && !alreadyOnWaitlist) {
            // Add student to waitlist
            const majorsList = student.majors.map(m => m.majorName).join(", ") || "Undeclared";
            
            currentClass.waitlist.push({
              student: studentId,
              sbuId: student.sbuId,
              name: student.name,
              majors: majorsList
            });
            
            await currentClass.save();
            
            registrationResults.push({
              classId: classId.toString(),
              courseInfo: currentClass.course,
              section: currentClass.section,
              success: true,
              onWaitlist: true,
              waitlistPosition: currentClass.waitlist.length,
              message: "Class is full. Successfully added to waitlist."
            });
            
            classesToRemoveFromCart.push(classId);
            continue;
          } else if (alreadyOnWaitlist) {
            registrationResults.push({
              classId: classId.toString(),
              courseInfo: currentClass.course,
              section: currentClass.section,
              success: false,
              message: "Already on waitlist for this class."
            });
            classesToRemoveFromCart.push(classId);
            continue;
          } else if (!hasWaitlistRoom) {
            registrationResults.push({
              classId: classId.toString(),
              courseInfo: currentClass.course,
              section: currentClass.section,
              success: false,
              message: "Class is full and waitlist is also full."
            });
            classesToKeepInCart.push(classId);
            continue;
          } else {
            registrationResults.push({
              classId: classId.toString(),
              courseInfo: currentClass.course,
              section: currentClass.section,
              success: false,
              message: "Class is full. Enable 'isWaiting' when adding to cart to join the waitlist."
            });
            classesToKeepInCart.push(classId);
            continue;
          }
        }

        // Check for time conflicts with already enrolled classes
        const enrolledClasses = await ClassModel.find({
          "enrolledStudents.student": studentId,
          "term.year": currentClass.term.year,
          "term.semester": currentClass.term.semester
        });

        let hasTimeConflict = false;
        let conflictingClass = null;

        for (const enrolledClass of enrolledClasses) {
          if (checkTimeConflict(enrolledClass, currentClass)) {
            hasTimeConflict = true;
            conflictingClass = enrolledClass;
            break;
          }
        }

        if (hasTimeConflict) {
          registrationResults.push({
            classId: classId.toString(),
            courseInfo: currentClass.course,
            section: currentClass.section,
            success: false,
            message: `Time conflict with ${conflictingClass.course.subject} ${conflictingClass.course.courseNum} - ${conflictingClass.section}.`
          });
          classesToKeepInCart.push(classId);
          continue;
        }

        // All validations passed - register the student
        currentClass.enrolledStudents.push({
          student: studentId,
          gpnc: null,
          grade: null,
          instructorSubmittedGrade: null,
          credits: currentClass.course.credits || 3
        });

        await currentClass.save();

        registrationResults.push({
          classId: classId.toString(),
          courseInfo: currentClass.course,
          section: currentClass.section,
          success: true,
          message: "Successfully registered."
        });
        
        classesToRemoveFromCart.push(classId);

      } catch (classError) {
        console.error(`Error registering for class ${cartItem.classId?._id}:`, classError);
        registrationResults.push({
          classId: cartItem.classId?._id?.toString() || "unknown",
          courseInfo: cartItem.classId?.course || {},
          section: cartItem.classId?.section,
          success: false,
          message: "Error processing registration for this class."
        });
        classesToKeepInCart.push(cartItem.classId?._id);
      }
    }

    // Update shopping cart - remove successfully registered classes
    student.shoppingCart = student.shoppingCart.filter(
      (cartItem) => !classesToRemoveFromCart.some(
        (removeId) => removeId.toString() === cartItem.classId.toString()
      )
    );

    await student.save();

    // Count successes and failures
    const successCount = registrationResults.filter(r => r.success).length;
    const failureCount = registrationResults.filter(r => !r.success).length;

    return res.status(200).json({
      message: "Success",
      data: {
        registrationResults,
        summary: {
          total: registrationResults.length,
          successful: successCount,
          failed: failureCount
        },
        remainingCartItems: student.shoppingCart.length
      }
    });

  } catch (error) {
    console.error("Error in registerClasses:", error);
    return res.status(500).json({
      message: "Internal server error. Unexpected failure in registering student for classes.",
      data: null
    });
  }
}

/**
 * Helper function to check if two classes have time conflicts
 */
function checkTimeConflict(class1, class2) {
  // If classes are on different days, no conflict
  if (!doClassDaysOverlap(class1.days, class2.days)) {
    return false;
  }

  // Check if time ranges overlap
  const start1 = parseTime(class1.startTime);
  const end1 = parseTime(class1.endTime);
  const start2 = parseTime(class2.startTime);
  const end2 = parseTime(class2.endTime);

  // Two time ranges overlap if one starts before the other ends
  return (start1 < end2 && start2 < end1);
}

/**
 * Helper function to check if two class day strings have overlapping days
 */
function doClassDaysOverlap(days1, days2) {
  const daySet1 = new Set(days1.split('').filter(c => c !== ' '));
  const daySet2 = new Set(days2.split('').filter(c => c !== ' '));
  
  for (const day of daySet1) {
    if (daySet2.has(day)) {
      return true;
    }
  }
  
  return false;
}

/**
 * Helper function to parse time string (e.g., "10:00 AM") to minutes since midnight
 */
function parseTime(timeString) {
  const match = timeString.match(/(\d+):(\d+)\s*(AM|PM)/i);
  if (!match) return 0;
  
  let hours = parseInt(match[1]);
  const minutes = parseInt(match[2]);
  const period = match[3].toUpperCase();
  
  if (period === 'PM' && hours !== 12) {
    hours += 12;
  } else if (period === 'AM' && hours === 12) {
    hours = 0;
  }
  
  return hours * 60 + minutes;
}
