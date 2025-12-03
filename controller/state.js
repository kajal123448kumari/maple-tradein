import { sequelize } from "../utils/db/index.js";
import nodemailer from "nodemailer"

export const findStates = async (req, res) => {
  try {
    const findstates = await sequelize.query(
      `select stateID,stateName from mx_state`
    );
    console.log("findstates", findstates);

    return res
      .status(200)
      .json({ message: "State fetched successfully!", data: findstates[0] });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Something went wrong!", error: error.message });
  }
};

export const findCityStores = async (req, res) => {
  const { stateId } = req.query;
  if (!stateId) {
    return res.status(400).json({ message: "Missing required fields!" });
  }
  try {
    const findcities = await sequelize.query(
      `select cityID,cityName from mx_city where stateId = ${stateId}`
    );
    console.log("findcities", findcities);
    const findstores = await sequelize.query(
      `select storeName from mx_stores where stateId = ${stateId}`
    );
    console.log("findstores", findstores);

    return res.status(200).json({
      message: "Cities fetched successfully!",
      data: { cities: findcities[0], stores: findstores[0] },
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Something went wrong!", error: error.message });
  }
};

export const findProductsAccordingToBrand = async (req, res) => {
  try {
    const { type ,subBrand} = req.query;
    if (!type)
      return res.status(400).json({ message: "Missing required fields!" });
    let response;
    if (type == "macbook") {
      response = await sequelize.query(`select distinct modelName FROM 
      mx_tradein_macbook ORDER BY modelName ASC`);
    } else if (type == "iphone") {
      response = await sequelize.query(`select distinct modelName FROM 
      mx_tradein_iphone_android where brandName = 'Apple' order by modelName ASC`);
    } else if (type == "ipad") {
      response = await sequelize.query(`select distinct modelName FROM 
      mx_tradein_ipad where brandName = 'Apple' order by modelName ASC`);
    } else if (type == "others") {
      response = await sequelize.query(`select distinct modelName FROM 
      mx_tradein_others order by modelName ASC`);
    } else if (type == "android") {
      if(!subBrand){
 response = await sequelize.query(
        `select distinct brandName from mx_tradein_iphone_android where brandName != 'Apple'`
      )
      }else{
        response = await sequelize.query(
        `select brandName, modelName from mx_tradein_iphone_android where brandName = '${subBrand}' `
      );
      }
      
      // response = await sequelize.query(`select distinct modelName FROM mx_tradein_iphone_android
      //   WHERE brandName != 'Apple' ORDER BY brandName ASC, modelName ASC`)
    }
    return res.status(200).json({
      message: "Variant fetched successfull!",
      data: response[0],
      count: response[0].length,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Something went wrong!", error: error.message });
  }
};

export const findVariants = async (req, res) => {
  let { type, brandName, modelName, processor, screenSize, storage } =
    req.query;
  try {
    let response;

    if (type == "ipad") {
      brandName = 'Apple'
      response = await sequelize.query(`select variant FROM 
      mx_tradein_ipad where modelName = '${modelName}' and brandName = '${brandName}'`);
    } else if (type == "macbook") {
      brandName = 'Apple'
      // response = await sequelize.query(`select storage, processor, screenSize,A, B, C, D FROM
      // mx_tradein_macbook where modelName = '${modelName}'`);
      let query = `select storage, processor, screenSize FROM 
       mx_tradein_macbook where modelName = '${modelName}'`;
      if (storage && !processor && !screenSize ) {
        query = `select storage, processor, screenSize FROM 
       mx_tradein_macbook where modelName = '${modelName}' and storage='${storage}'`;
      }else if(storage && processor && !screenSize){
query = `select processor, screenSize,A, B, C, D FROM 
       mx_tradein_macbook where modelName = '${modelName}' and storage='${storage}' and processor = '${processor}'`;
      }else if(storage && processor && screenSize){
        query = `select storage, processor, screenSize, A, B, C, D FROM 
       mx_tradein_macbook where modelName = '${modelName}' and storage='${storage}' 
       and processor = '${processor}' and screenSize='${screenSize}'`;
      }
      response = await sequelize.query(query)
    }else if(type=="others"){
      response = await sequelize.query(`select variant, A,B,C,D  FROM 
      mx_tradein_others where modelName='${modelName}'`)
      }else{
      response = await sequelize.query(`select  modelName ,variant FROM 
      mx_tradein_iphone_android where modelName = '${modelName}' and brandName = '${brandName}'`);
      }
    return res.status(200).json({
      message: "Variant fetched successfull!",
      data: response[0],
      count: response[0].length,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Something went wrong!", error: error.message });
  }
};

export const findPriceAccordingToInput = async (req, res) => {
  try {
    const { type, modelName, variant, input, processor, screenSize } =
      req.query;
      console.log("req.query",req.query);
      
    if (!type || !modelName || !variant || !input)
      return res.status(400).json({ message: "Missing required fields!" });
    let response;
    if (type == "ipad") {
      response = await sequelize.query(`select ${input} FROM 
      mx_tradein_ipad where modelName = '${modelName}' and variant = '${variant}'`);
    }else if (type == "macbook") {
      response = await sequelize.query(`select ${input} FROM 
       mx_tradein_macbook where modelName = '${modelName}' and storage='${variant}' 
       and processor = '${processor}' and screenSize='${screenSize}'`);
    }else if(type=="others"){
      let variantIncoming = req.query.variant;

  // Fix only the spaces that replaced '+'
  // Logic: if original "+" is lost, it's between non-space characters
  let variantFixed = variantIncoming.replace(/(?<=\w) (?=\w)/g, "+");
      console.log(variantFixed);
      
      response = await sequelize.query(`select ${input} FROM 
      mx_tradein_others where modelName='${modelName}' and variant = '${variantFixed}'`)
    }else{
      response =
        await sequelize.query(`select ${input} from mx_tradein_iphone_android 
       where modelName = '${modelName}' and variant = '${variant}'`);
    }
    return res.status(200).json({
      message: "Variant fetched successfull!",
      data: response[0],
      count: response[0].length,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Something went wrong!", error: error.message });
  }
};

// for android
export const findProductsByBrand = async (req, res) => {
  try {
    const { brand } = req.query;
    if (!brand)
      return res.status(400).json({ message: "Missing required fields!" });
    const response = await sequelize.query(
      `select brandName, modelName from mx_tradein_iphone_android where brandName = '${brand}' `
    );
    return res.status(200).json({
      message: "Variant fetched successfull!",
      data: response[0],
      count: response[0].length,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Something went wrong!", error: error.message });
  }
};

export const addTradeInData = async(req,res) => {
  try {
    const {
    fullName, email,phone,stateID,cityID,store,otherStore,condition,
    productImage,price,device,storage,processor,screensize } = req.body

    const attributes = {storage,processor,screensize}
    let tempstore = store
    if(store=="other") tempstore = otherStore 
    const newEntry = {
       fullName, email,phone,customerType : "Walk-in",stateID,cityID,store:tempstore,
    productImage,device,deviceCondition :condition,attributes :JSON.stringify(attributes),price
    }
    const query = ` INSERT INTO mx_tradein_campaign_leads
  ( fullName, email, phone, customerType, stateID, cityID, store, device, deviceCondition,
    attributes, price, dateAdded )
  VALUES (:fullName, :email, :phone, :customerType, :stateID, :cityID, :store, :device,
   :deviceCondition, :attributes, :price, NOW())`;

    const newTradeIn = await sequelize.query(query,{replacements:newEntry})
    console.log("newTradeInnewTradeIn",newTradeIn);
    await sendEmail(email,fullName,condition,price,phone,storage,device)
     return res
      .status(201)
      .json({ message: "Data added successfully!",data:newTradeIn });
  } catch (error) {
     return res
      .status(500)
      .json({ message: "Something went wrong!", error: error.message });
  }
}

const sendEmail = async(email,name,condition,price,phone,storage,device) =>{
  try {
    let conditionText;
    if (condition=="A") conditionText = "Very Good"
    else if (condition=="B") conditionText = "Good"
    else if (condition=="B") conditionText = "Fair"
    else conditionText = "Very Bad"

     console.log("true-----",conditionText);
     const formattedPrice = `₹${price.toLocaleString('en-IN')}`;
    let htmlTemplate = `
    <!DOCTYPE html
  PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html>

<head>
  <meta charset="utf-8" content="text/html;" http-equiv="Content-Type" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Welcome to Maple!</title>
  <style type="text/css">
    .mailWrapp * {
      margin: 0px;
      padding: 0px;
    }

    html,
    body {
      margin: 0 !important;
      padding: 0 !important;
      width: 100% !important;
    }

    * {
      -ms-text-size-adjust: 100%;
      -webkit-text-size-adjust: 100%;
    }

    .mailWrapp {
      max-width: 750px !important;
      width: 100%;
      border-radius: 12px;
      background-color: #95d695;
      background-image: url('https://maplestore-stage.s3.amazonaws.com/production/new-ui-email-images/grident-bg.png');
      background-size: 100% 100%;
      background-repeat: no-repeat;
      background-position: center top;
    }

    table {
      border-collapse: collapse;
      border-spacing: 0;
      border: 0;
    }

    tr {
      border-collapse: collapse;
      border-spacing: 0;
      border: 0;
    }

    td {
      border-collapse: collapse;
      border-spacing: 0;
      border: 0;
    }
  </style>
</head>

<body>
  <table class="mailWrapp" bgcolor="#95D695" cellpadding="0" cellspacing="0" border="0" width="100%"
    style="border-collapse: collapse;border-radius: 10px;overflow: hidden;" align="center";max-width: 750px;>
    <tbody>
      <tr>
        <td style="
              padding: 1px;
              border-radius: 10px;
              background-color: #95d695;
              background-image: url('https://maplestore-stage.s3.amazonaws.com/production/new-ui-email-images/grident-bg.png');
              background-size: 100% 100%;
              background-repeat: no-repeat;
              background-position: center top;
              overflow: hidden;
            ">
          <table bgcolor="#ffffff" cellpadding="0" cellspacing="0" border="0" width="100%"
            style="border-collapse: collapse; border-radius: 10px;overflow: hidden;" align="center">
            <tbody>
              <tr class="hideResp">
                <td style="background-color: #ffffff;border-radius: 10px 10px 0 0 ;">&nbsp;</td>
              </tr>
              <!-- header logo start -->
              <tr>
              <tr>
                <td style="text-align: center; padding: 10px 14px;background-color: #ffffff;">
                  <img style="border: 0; outline: none; max-width: 180px; width: 100%"
                    src="https://maplestore-stage.s3.amazonaws.com/production/new-ui-email-images/logo.png" />
                </td>
              </tr>
      </tr>
      <!-- header logo end -->
      <tr class="hideResp">
        <td style="background-color: #ffffff;">&nbsp;</td>
      </tr>
      <!-- header banner start-->
      <tr>
        <td style="text-align: center; padding: 0px">
          <img border="0"
            style="float:left; margin:0; border:0; padding:0; display:block; height:auto !important; max-width:750px !important; width:750px; "
            src="https://maplestore-stage.s3.amazonaws.com/production/new-ui-email-images/trade-in-banner.png" />
        </td>
      </tr>
      <!-- header banner end-->
      <tr class="hideResp">
        <td style="background-color: #ffffff;">&nbsp;</td>
      </tr>
      <!-- Main Content start -->
      <tr>
        <td style="padding: 10px 14px;background-color: #ffffff;">
          <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 550px;margin: 0 auto;">
            <tbody>
              <tr>
                <td style="
                              font-family: Arial, Helvetica, sans-serif;
                              font-size: 22px;
                              color: #000000;
                              text-align: center;
                              padding: 10px 14px;
                              line-height: 20px;
                              font-weight: 700;
                            ">
                  Hi ${name},
                </td>
              </tr>
              <tr>
                <td style="
                              font-family: Arial, Helvetica, sans-serif;
                              font-size: 18px;
                              color: #000000;
                              text-align: center;
                              padding: 10px;
                              font-weight: 500;
                              line-height: 24px;
                              ">
                  Thank you for showing interest in selling your
                </td>
              </tr>
              <tr class="hideResp">
                <td style="background-color: #ffffff;">&nbsp;</td>
              </tr>
              <tr>
                <td>
                  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin: 0 auto;">
                    <tbody>
                      <tr>
                        <td style="width: 100%;
                                      padding: 1px;
                                      border-radius: 12px;
                                      overflow: hidden;
                                      background-color: #95d695;
                                      background-image: url('https://maplestore-stage.s3.amazonaws.com/production/new-ui-email-images/grident-bg.png');
                                      background-size: 100% 100%;
                                      background-repeat: no-repeat;
                                      background-position: center top;">
                          <table width="100%" border="0" cellspacing="0" cellpadding="0" bgcolor="#ffffff"
                            style="border-radius: 12px;overflow: hidden;">
                            <tr>
                              <td style="padding: 20px;background-color: #ffffff;border-radius: 12px;overflow: hidden;">
                                <table width="70%" border="0" cellspacing="0" cellpadding="0" bgcolor="#ffffff"
                                  style="border-radius: 0px;overflow: hidden;margin: 0 auto;">
                                  <tr>
                                    <td>
                                      <table width="100%" border="0" cellspacing="0" cellpadding="0"
                                        style="margin: 0 auto;">
                                        <tbody>
                                          <tr>
                                            <td style="width: 100%;
                                                                  padding: 1px;
                                                                  overflow: hidden;
                                                                  background-color: #95d695;
                                                                  background-image: url('https://maplestore-stage.s3.amazonaws.com/production/new-ui-email-images/grident-bg.png');
                                                                  background-size: 100% 100%;
                                                                  background-repeat: no-repeat;
                                                                  background-position: center top;">
                                              <table width="100%" border="0" cellspacing="0" cellpadding="0"
                                                bgcolor="#ffffff" style="overflow: hidden;">
                                                <tr>
                                                  <td>
                                                    <img
                                                      src="https://maplestore-stage.s3.amazonaws.com/production/products/iphone16/i16_plus/i16_plus_1.png"
                                                      alt="" width="150px" height="200px"
                                                      style="object-fit: cover;vertical-align: middle;" />
                                                  </td>
                                                </tr>
                                              </table>
                                            </td>
                                          </tr>
                                        </tbody>
                                      </table>
                                    </td>
                                    <td style=" 
                                                          border-radius: 10px;
                                                          padding: 0px 0 0 20px;
                                                          text-align: center;
                                                          background-color: #ffffff;
                                                          ">
                                      <table width="100%" border="0" cellspacing="0" bgcolor="#ffffff" cellpadding="0"
                                        style="
                                                            background-color: #ffffff;
                                                            border-radius: 10px;
                                                            width: 100%;
                                                            ">
                                        <tr>
                                          <td colspan="3" style="
                                                                  color: #000000;
                                                                  font-size: 16px;
                                                                  line-height: 24px;
                                                                  padding: 7px 0;
                                                                  text-align: left;
                                                                  font-weight: 700;
                                                                  font-family: Arial, sans-serif;
                                                                  ">
                                            ${device}
                                          </td>
                                        </tr>
                                        <tr>
                                          <td style="
                                                                  color: #89888F;
                                                                  font-size: 14px;
                                                                  line-height: 22px;
                                                                  padding: 0px;
                                                                  text-align: left;
                                                                  font-weight: 500;
                                                                  font-family: Arial, sans-serif;
                                                                  width: 30%;
                                                                  ">
                                            Condition
                                          </td>
                                          <td style="
                                                                  color: #89888F;
                                                                  font-size: 14px;
                                                                  line-height: 22px;
                                                                  padding: 0px;
                                                                  text-align: left;
                                                                  font-weight: 600;
                                                                  font-family: Arial, sans-serif;
                                                                  width: 10%;

                                                                  ">
                                            :
                                          </td>
                                          <td style="
                                                                  color: #89888F;
                                                                  font-size: 14px;
                                                                  line-height: 22px;
                                                                  padding: 0px;
                                                                  text-align: left;
                                                                  font-weight: 600;
                                                                  font-family: Arial, sans-serif;
                                                                  ">
                                            ${condition}
                                          </td>
                                        </tr>
                                        <tr>
                                          <td style="
                                                                  color: #89888F;
                                                                  font-size: 14px;
                                                                  line-height: 22px;
                                                                  padding: 0px;
                                                                  text-align: left;
                                                                  font-weight: 500;
                                                                  font-family: Arial, sans-serif;
                                                                  width: 30%;
                                                                  ">
                                            Storage
                                          </td>
                                          <td style="
                                                                  color: #89888F;
                                                                  font-size: 14px;
                                                                  line-height: 22px;
                                                                  padding: 0px;
                                                                  text-align: left;
                                                                  font-weight: 600;
                                                                  font-family: Arial, sans-serif;
                                                                  width: 10%;

                                                                  ">
                                            :
                                          </td>
                                          <td style="
                                                                  color: #89888F;
                                                                  font-size: 14px;
                                                                  line-height: 22px;
                                                                  padding: 0px;
                                                                  text-align: left;
                                                                  font-weight: 600;
                                                                  font-family: Arial, sans-serif;
                                                                  ">
                                            ${storage}
                                          </td>
                                        </tr>
                                        <tr>
                                          <td style="
                                                                  color: #89888F;
                                                                  font-size: 14px;
                                                                  line-height: 22px;
                                                                  padding: 0px 0 5px 0;
                                                                  text-align: left;
                                                                  font-weight: 500;
                                                                  font-family: Arial, sans-serif;
                                                                  width: 30%;
                                                                  ">
                                            Color
                                          </td>
                                          <td style="
                                                                  color: #89888F;
                                                                  font-size: 14px;
                                                                  line-height: 22px;
                                                                  padding: 0px;
                                                                  text-align: left;
                                                                  font-weight: 600;
                                                                  font-family: Arial, sans-serif;
                                                                  width: 10%;

                                                                  ">
                                            :
                                          </td>
                                          <td style="
                                                                  color: #89888F;
                                                                  font-size: 14px;
                                                                  line-height: 22px;
                                                                  padding: 0px;
                                                                  text-align: left;
                                                                  font-weight: 600;
                                                                  font-family: Arial, sans-serif;
                                                                  ">
                                            Black
                                          </td>
                                        </tr>
                                        <tr>
                                          <td colspan="3" style="
                                                                  color: #89888F;
                                                                  font-size: 16px;
                                                                  line-height: 24px;
                                                                  padding: 7px 0px;
                                                                  text-align: left;
                                                                  font-weight: 500;
                                                                  font-family: Arial, sans-serif;
                                                                  ">
                                            Total: <strong style="font-size: 18px;line-height: 24px;">${formattedPrice}
                                            </strong>
                                          </td>
                                        </tr>
                                      </table>
                                    </td>
                                  </tr>
                                </table>
                              </td>
                            </tr>
                          </table>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </td>
              </tr>
              <tr class="hideResp">
                <td style="background-color: #ffffff;">&nbsp;</td>
              </tr>
              <tr>
                <td style="
                              font-family: Arial, Helvetica, sans-serif;
                              font-size: 18px;
                              color: #000000;
                              text-align: center;
                              padding: 10px;
                              line-height: 24px;
                              font-weight: 500;
                              ">
                  Our team will shortly connect with you on
                </td>
              </tr>

              <tr class="hideResp">
                <td>&nbsp;</td>
              </tr>
              <tr>
                <td>
                  <table border="0" cellspacing="0" cellpadding="0" align="center" style="margin: 0 auto;">
                    <tbody>
                      <tr>
                        <td>
                          <img src="https://maplestore-stage.s3.amazonaws.com/production/new-ui-email-images/email.png"
                            width="180px" height="54px" alt="" />
                        </td>
                        <td style="width: 50px;">&nbsp;</td>
                        <td style="width:65%;
                                      padding: 1px;
                                      border-radius: 10px;
                                      overflow: hidden;
                                      background-color: #95d695;
                                      background-image: url('https://maplestore-stage.s3.amazonaws.com/production/new-ui-email-images/grident-bg.png');
                                      background-size: 100% 100%;
                                      background-repeat: no-repeat;
                                      background-position: center top;">
                          <table width="100%" border="0" cellspacing="0" cellpadding="0" bgcolor="#ffffff"
                            style="border-radius: 10px;overflow: hidden;">
                            <tr>
                              <td
                                style="padding: 16px; background-color: #ffffff;border-radius: 10px;overflow: hidden;">
                                <table width="100%" border="0" cellspacing="0" cellpadding="0" bgcolor="#ffffff"
                                  style="border-radius: 10px;overflow: hidden;margin: 0 auto;">
                                  <tr>
                                    <td style="
                                                        font-family: Arial, Helvetica, sans-serif;
                                                        font-size: 16px;
                                                        color: #000000;
                                                        text-align: left;
                                                        padding: 0px;
                                                        line-height: 24px;
                                                        font-weight: 700;
                                                        border-radius: 10px;
                                                        overflow: hidden;
                                                        ">
                                      ${email}
                                    </td>
                                  </tr>
                                </table>
                              </td>
                            </tr>
                          </table>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </td>
              </tr>
              <tr class="hideResp">
                <td>&nbsp;</td>
              </tr>
              <tr>
                <td style="padding-bottom: 10px;">
                  <table border="0" cellspacing="0" cellpadding="0" align="center" style="margin: 0 auto;">
                    <tbody>
                      <tr>
                        <td>
                          <img src="https://maplestore-stage.s3.amazonaws.com/production/new-ui-email-images/phone.png"
                            width="180px" height="54px" alt="" />
                        </td>
                        <td style="width: 50px;">&nbsp;</td>
                        <td style="width:65%;
                                      padding: 1px;
                                      border-radius: 10px;
                                      overflow: hidden;
                                      background-color: #95d695;
                                      background-image: url('https://maplestore-stage.s3.amazonaws.com/production/new-ui-email-images/grident-bg.png');
                                      background-size: 100% 100%;
                                      background-repeat: no-repeat;
                                      background-position: center top;">
                          <table width="100%" border="0" cellspacing="0" cellpadding="0" bgcolor="#ffffff"
                            style="border-radius: 10px;overflow: hidden;">
                            <tr>
                              <td
                                style="padding: 16px; background-color: #ffffff;border-radius: 10px;overflow: hidden;">
                                <table width="100%" border="0" cellspacing="0" cellpadding="0" bgcolor="#ffffff"
                                  style="border-radius: 10px;overflow: hidden;margin: 0 auto;">
                                  <tr>
                                    <td style="
                                                        font-family: Arial, Helvetica, sans-serif;
                                                        font-size: 16px;
                                                        color: #000000;
                                                        text-align: left;
                                                        padding: 0px;
                                                        line-height: 24px;
                                                        font-weight: 700;
                                                        border-radius: 10px;
                                                        overflow: hidden;
                                                        ">
                                      +91 ${phone}
                                    </td>
                                  </tr>
                                </table>
                              </td>
                            </tr>
                          </table>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </td>
              </tr>
              <!-- Contact info start -->
              <tr class="hideResp">
                <td>&nbsp;</td>
              </tr>
              <tr>
                <td style="
                              font-family: Arial, Helvetica, sans-serif;
                              font-size: 22px;
                              color: #000000;
                              text-align: center;
                              padding: 0 10px;
                              line-height: 30px;
                              font-weight: 700;
                              ">
                  Need help? Our support team is here for you.
                </td>
              </tr>
              <tr class="hideResp">
                <td>&nbsp;</td>
              </tr>
              <tr>
                <td>
                  <table width="100%" border="0" cellspacing="0" cellpadding="0">
                    <tr>
                      <td style="
                                        width: 50%; 
                                        color: #000000;
                                        font-size: 14px;
                                        line-height: 22px;
                                        padding: 0 10px 0 0;
                                        font-family: Arial, sans-serif;
                                        border-right: 1px solid #000000;
                                        text-align: right;
                                        vertical-align: middle;
                                        ">
                        <a href="tel:+91 63660 63660" style="color: #000000;
                                          font-size: 14px;
                                          line-height: 20px;
                                          text-decoration: none;
                                        vertical-align: middle;
                                          font-family: Arial, sans-serif;">
                          <img
                            src="https://cdn.shopify.com/s/files/1/0962/1949/6746/files/Call.png?v=1763528183"
                            height="20px" width="20px" style="vertical-align: text-bottom;padding-right: 7px;"
                            alt="" />+91 63660 63660</a>
                      </td>
                      <td style="
                                        color: #000000;
                                        font-size: 14px;
                                        line-height: 20px;
                                        padding: 0 0 0 10px;
                                        font-family: Arial, sans-serif;
                                        text-align: left;
                                        vertical-align: middle;
                                        ">
                        <a href="mailto:care@mapledti.com" style="width: 50%; color: #000000;
                                          font-size: 14px;
                                          line-height: 20px;
                                          text-decoration: none;
                                          vertical-align: middle;
                                          font-family: Arial, sans-serif;">
                          <img
                            src="https://cdn.shopify.com/s/files/1/0962/1949/6746/files/Mail.png?v=1763528263"
                            height="20px" width="20px" style="vertical-align: text-bottom;padding-right: 7px;"
                            alt="" />+care@mapledti.com</a>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
              <tr class="hideResp">
                <td>&nbsp;</td>
              </tr>
              <!-- Contact info end -->
            </tbody>
          </table>
        </td>
      </tr>
      <!-- Main Content end -->
      <!-- Footer Start -->
      <tr>
        <td style="background-color: #95d695;
                      background-image: url('https://maplestore-stage.s3.amazonaws.com/production/new-ui-email-images/grident-bg.png');
                      background-size: 100% 100%;
                      background-repeat: no-repeat;
                      border-radius:0 0 10px 10px ;
                      background-position: center top;">
          <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin: 0 auto; ">
            <tbody>
              <tr class="hideResp">
                <td>&nbsp;</td>
              </tr>
              <tr>
                <td style="width: 100%; text-align: center">
                  <table align="center" border="0" cellspacing="0" cellpadding="0" style="margin: 0 auto;">
                    <tbody>
                      <tr>
                        <td colspan="6" style="
                                              font-family: Arial, Helvetica, sans-serif;
                                              font-size: 24px;
                                              color: #000000;
                                              text-align: center;
                                              padding: 10px 0 20px 0;
                                              line-height: 32px;
                                              font-weight: 700;
                                              ">
                          Follow Us
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 0 10px;">
                          <a href="https://www.facebook.com/MapleIndia/" target="_blank" style="
                                                text-decoration: none;
                                                text-align: center;
                                                " rel="noopener noreferrer">
                            <img src="https://maplestore-stage.s3.amazonaws.com/production/new-ui-email-images/fb.png"
                              width="24px" height="24px" alt="" />
                          </a>
                        </td>
                        <td style="padding: 0 10px;">
                          <a href="https://x.com/i/flow/login?redirect_after_login=%2Fmapleapr" target="_blank" style="
                                                text-decoration: none;
                                                text-align: center;
                                                " rel="noopener noreferrer">
                            <img src="https://maplestore-stage.s3.amazonaws.com/production/new-ui-email-images/x.png"
                              width="24px" height="24px" alt="" />
                          </a>
                        </td>
                        <td style="padding: 0 10px;">
                          <a href="https://www.instagram.com/mapleindia/?hl=en" target="_blank" style="
                                                text-decoration: none;
                                                text-align: center;
                                                " rel="noopener noreferrer">
                            <img src="https://maplestore-stage.s3.amazonaws.com/production/new-ui-email-images/inst.png"
                              width="24px" height="24px" alt="" />
                          </a>
                        </td>
                        <td style="padding: 0 10px;">
                          <a href="https://www.linkedin.com/company/maple-apple-premium-reseller/?originalSubdomain=in"
                            target="_blank" style="
                                                text-decoration: none;
                                                text-align: center;
                                                " rel="noopener noreferrer">
                            <img src="https://maplestore-stage.s3.amazonaws.com/production/new-ui-email-images/in.png"
                              width="24px" height="24px" alt="" />
                          </a>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </td>
              </tr>
              <tr class="hideResp">
                <td style="border-radius:0 0 10px 10px ;">&nbsp;</td>
              </tr>
            </tbody>
          </table>
        </td>
      </tr>
      <!-- Footer end -->
    </tbody>
  </table>
  </td>
  </tr>
  </tbody>
  </table>
</body>

</html>`
    const transport = nodemailer.createTransport({
      service:"gmail",
        auth: {
            user: 'kajal.kumari@ens.enterprises', // Your email address
            pass: 'zxsrusujjschettl', // Your email password or app-specific password
        },
    })
    const mailoptions = {
        from: 'kajal.kumari@ens.enterprises', 
        to: email, 
        subject: "Trade-in Campaign Leads Report", 
        html: htmlTemplate, 
    }
    const sent = await transport.sendMail(mailoptions)
    console.log("Sent mail",sent.response);
    
  } catch (error) {
    console.error("Error sending email",error.message);
  }
}
