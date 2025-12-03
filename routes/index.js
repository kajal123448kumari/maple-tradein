import express from "express"
import { findStates,findCityStores,findProductsAccordingToBrand, findVariants,
    findProductsByBrand, findPriceAccordingToInput, 
    addTradeInData
    } from "../controller/state.js";

const router = express.Router()

router.get("/find-states",findStates);
router.get("/find-city-stores",findCityStores);
router.get("/find-products",findProductsAccordingToBrand);
router.get("/find-productsByBrand",findProductsByBrand)
router.get("/find-variants",findVariants)
router.get("/find-price",findPriceAccordingToInput)
router.post("/new-tradeIn",addTradeInData)


export default router;
