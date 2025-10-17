import express from "express";
import { editClassCapacity } from "../routeHandlers/edit/editClassCapacity.js";

const editRouter = express.Router();

editRouter.put("/class/:id/capacity", editClassCapacity);

export default editRouter;
