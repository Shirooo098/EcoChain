import { Router } from "express";
import { requireAuth } from "../../middleware/auth.middleware";
import { getCart, addCartItem, updateCartItem, removeCartItem } from "./cart.controller";

export const cartRouter = Router();

cartRouter.get("/", requireAuth, getCart);
cartRouter.post("/items", requireAuth, addCartItem);
cartRouter.patch("/items/:rewardId", requireAuth, updateCartItem);
cartRouter.delete("/items/:rewardId", requireAuth, removeCartItem);