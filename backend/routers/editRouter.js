import express from "express";
import { editClassCapacity } from "../routeHandlers/edit/editClassCapacity.js";
import { authorize } from "../middleware/authorize.js";

const editRouter = express.Router();

editRouter.put("/class/:id/capacity", authorize(["registrar"]), editClassCapacity);

export default editRouter;
