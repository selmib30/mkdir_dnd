import express from "express";
import { list, createForm, toggleFavori } from "../controllers/persoController.js";

const router = express.Router();

router.get("/", list);
router.get("/nouveau", createForm);
router.post("/:id/favori", toggleFavori); // POST car un formulaire HTML ne sait pas faire PUT

export default router;
