import { Router } from "express";
import { requireCompletedMobileUser } from "../../middleware/auth.middleware";
import {
  getCart,
  addCartItem,
  updateCartItem,
  removeCartItem,
} from "./cart.controller";

export const cartRouter = Router();

cartRouter.get("/", requireCompletedMobileUser, getCart);

cartRouter.post("/items", requireCompletedMobileUser, addCartItem);

cartRouter.patch(
  "/items/:rewardId",
  requireCompletedMobileUser,
  updateCartItem,
);

cartRouter.delete(
  "/items/:rewardId",
  requireCompletedMobileUser,
  removeCartItem,
);
