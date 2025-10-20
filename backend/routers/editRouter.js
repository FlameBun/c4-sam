import express from "express";
import { editClassCapacity } from "../routeHandlers/edit/editClassCapacity.js";
import editCurrentDateOffset from "../routeHandlers/edit/editCurrentDateOffset.js";
import { authorize } from "../middleware/authorize.js";

const editRouter = express.Router();

// Edit class capacity
editRouter.put("/class/:id/capacity", authorize(["registrar"]), editClassCapacity);

// Edit current date offset
editRouter.put("/currentDate", authorize(["registrar"]), editCurrentDateOffset);

export default editRouter;
