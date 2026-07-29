import { createTransport } from 'nodemailer'
// import fs from 'fs'
// import { chromium } from 'playwright-chromium'
import config from '../config'
import { renderQuestions } from './helper'
// import path from 'path'
export const sendTemplateMail = async (params) => {
  const mailOptions = {
    from: `Sigma Solve ${params.from ?? 'jobs@sigmasolve.net'}`,
    to: params.to,
    subject: params.subject,
    html: params.html,
    attachments: params.attachments,
  }

  try {
    return await createTransport({
      host: config.MAIL_HOST,
      port: config.MAIL_PORT,
      auth: {
        user: 'pateldhairya2412@gmail.com', /// companies sysytem mail
        pass: 'ofru uhid uorc ohcp',
      },
    }).sendMail(mailOptions)
  } catch (error) {
    throw new Error('Third party email server error')
  }
}

export const sendResetPasswordEmail = async (email, resetToken) => {
  const resetLink = `${process.env.APP_URL}/auth/reset-password?token=${resetToken}`
  const emailOption = {
    to: email,
    from: config.MAIL_ADDRESS,
    subject: 'Reset Password Link',
    html: `<!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <title>Password Reset</title>
        <style>
            body {
                font-family: Arial, sans-serif;
            }
            .container {
                padding: 20px;
                background-color: #f2f2f2;
            }
            .button {
                padding: 10px;
                background-color: #4CAF50;
                text-align: center;
                display: inline-block;
                border-radius: 3px;
            }
            a {
              text-decoration: none;
                color: white;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <h1>Password Reset Request</h1>
            <p>Hello,</p>
            <p>We received a request to reset your password. If you didn't make the request, you can ignore this email.</p>
            <p>Click the link below to reset your password:</p>
            <a href="${resetLink}" style="text-decoration: none; color: #ffffff;" class="button">Reset Password</a>        </div>
    </body>
    </html>`,
  }
  return await sendTemplateMail(emailOption)
}
// Assesment Succsess mail

export const sendSuccessEmailHr = async (
  name,
  lastname,
  experience,
  technology,
  Totalquestions,
  Answered,
  wrongAnswered,
  Unanswered,
  PassStatus,
  QuestionsArray,
  percentage,
  passingPercentage,
) => {
  const questions = renderQuestions(QuestionsArray)
  //   const imagePath = path.join(__dirname, '../../public/logo.png')
  //   const imageBuffer = fs.readFileSync(imagePath)
  //   const base64EncodedLogo = imageBuffer.toString('base64')
  //   const htmlContent = `<!DOCTYPE html>
  //   <html lang="en">
  //   <head>
  //       <meta charset="UTF-8">
  //       <meta name="viewport" content="width=device-width, initial-scale=1.0">
  //       <title>Sigma Solve</title>
  //       <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
  //       <style>
  //       @import url('https://fonts.googleapis.com/css2?family=Roboto&display=swap');

  //       @font-face {
  //         font-family: 'Roboto';
  //         font-style: normal;
  //         font-weight: 400;
  //         font-display: swap;
  //         src: url(https://fonts.gstatic.com/s/roboto/v30/KFOmCnqEu92Fr1Mu72xKOzY.woff2) format('woff2');
  //         unicode-range: U+0460-052F, U+1C80-1C88, U+20B4, U+2DE0-2DFF, U+A640-A69F, U+FE2E-FE2F;
  //       }
  //           * {
  //               margin: 0;
  //               padding: 0;
  //               box-sizing: border-box;
  //           }

  //           @font-face {
  //             font-family: 'Roboto';
  //             font-style: normal;
  //             font-weight: 400;
  //             src: local('Roboto'), local('Roboto-Regular'), url(data:font/woff2;base64,...) format('woff2'); /* Replace ... with the base64-encoded font data */
  //           }
  //           body {
  //             font-family: 'Roboto', sans-serif;
  //             font-size: 16px;
  //           }

  //           .container {
  //               display: flex;
  //               flex-direction: column;

  //           }

  //           .header {
  //               margin: 20px 15px 10px 15px;
  //               height: 60px;
  //               display: flex;
  //               justify-content: center;
  //               align-items: center;
  //           }

  //           .header img {
  //               width: 200px;
  //               height: 40px;

  //           }

  //           .candidate-info {
  //               text-align: center;
  //               margin-bottom: 20px;
  //           }

  //           .candidate-info p {
  //               margin: 5px 0;
  //           }

  //           table {
  //               width: 100%;
  //               font-size: 16px;
  //               margin-top: 20px;
  //           }

  //           th, td {
  //               border: 1px solid black;
  //               padding: 10px;
  //               text-align: center;
  //           }

  //           th {
  //               background-color: #f2f2f2;
  //           }

  //           .total-result {
  //             background-color: #f7f7f7;
  //             border-radius: 10px;
  //             margin: 40px auto; /* Set margin-top to 40px and margin to auto */
  //             padding: 20px;
  //             text-align: center; /* Add text-align: center to center the content */
  //         }

  //         .total-result h3 {
  //             font-size: 1.5rem;
  //             color: green;
  //             margin-bottom: 20px; /* Add margin-bottom to provide space between h3 and table */
  //         }

  //         .total-result hr {
  //             margin: 10px 0;
  //             border: 1px solid #ccc;
  //         }

  //           .result-table {
  //               margin-top: 20px;
  //           }

  //           .result-table th {
  //               background-color: #f2f2f2;
  //           }

  //           .result-table td {
  //               text-align: left;
  //           }

  //           table.no-border,
  //           table.no-border th,
  //           table.no-border td {
  //               border: none;
  //           }

  //           table.no-border td:first-child {
  //               text-align: left;
  //               padding-right: 20px;
  //           }

  //           .footer-container {
  //             display: flex;
  //             justify-content: space-evenly;
  //             margin-top: 20px;  /* Adjust this margin as needed */
  //         }

  //         .footer {
  //           display: flex;
  //           justify-content: space-evenly;
  //           height: 100px;
  //         }

  //         .card {
  //           display: flex;
  //           align-items: center;
  //           margin-right: 15px;
  //         }

  //         .cardContent p {
  //           margin: 0;
  //           font-size: 10px;
  //         }

  //         .icon {
  //           border: 2px solid darkblue;
  //           padding: 5px; /* Adjust padding as needed */
  //           border-radius: 50%;
  //           margin-right: 15px;
  //         }

  //         i.fa-solid.fa-phone,
  //         i.fa-solid.fa-globe,
  //         i.fa-solid.fa-location-dot {
  //           margin: 0;
  //           font-size: 18px;
  //           color: darkblue;
  //         }

  //       </style>
  //   </head>
  //   <body>
  //       <div class="container">
  //           <div class="header">
  //           <img src='data:image/png;base64,${base64EncodedLogo}' alt="logo" width="250px" height="60px">
  //           </div>
  //           <div class="body">
  //               <div class="candidate-info">
  //                   <p>Candidate Name: <strong>${name} ${lastname}</strong></p>
  //                   <p>Experience: <strong>${experience}</strong></p>
  //                   <p>Technology: <strong>${technology}</strong></p>
  //               </div>
  //               <table>
  //                   <tr>
  //                       <th>Question No</th>
  //                       <th style="background-color: #f2f2f2;">Question</th>
  //                       <th style="background-color: #f2f2f2;">Your answer</th>
  //                       <th style="background-color: #f2f2f2;">Correct Answers</th>
  //                   </tr>
  //                   ${questions}
  //               </table>
  //               <div class="total-result">
  //                   <h3>Marks: ${Answered}/${Totalquestions}</h3>
  //                   <hr>
  //                   <table class="no-border">
  //                       <tr>
  //                           <td>Total number of questions:</td>
  //                           <td>${Totalquestions}</td>
  //                       </tr>
  //                       <tr>
  //                           <td>Number of answered questions:</td>
  //                           <td>${Answered + wrongAnswered}</td>
  //                       </tr>
  //                       <tr>
  //                           <td>Number of unanswered questions:</td>
  //                           <td>${Unanswered}</td>
  //                       </tr>
  //                       <tr>
  //                           <td>Number of Correct answered questions:</td>
  //                           <td>${Answered}</td>
  //                       </tr>
  //                       <tr>
  //                           <td>Passing Percentage:</td>
  //                           <td>${passingPercentage}%</td>
  //                       </tr>
  //                       <tr>
  //                           <td>Percentage:</td>
  //                           <td>${percentage}</td>
  //                       </tr>
  //                       <tr>
  //                           <td>Result:</td>
  //                           <td>${PassStatus}</td>
  //                       </tr>
  //                   </table>
  //               </div>
  //           </div>
  //               <div class="footer">
  //                   <div class="card">
  //                       <span class="icon">
  //                           <i class="fa-solid fa-phone"></i>
  //                       </span>
  //                       <div class="cardContent">
  //                           <p>+91 9898095243</p>
  //                           <p>079 29708387</p>
  //                       </div>
  //                   </div>
  //                   <div class="card">
  //                       <span class="icon">
  //                       <i class="fa-solid fa-globe"></i>
  //                       </span>
  //                       <div class="cardContent">
  //                           <p>www.sigmasolve.com</p>
  //                           <p>CIN: L72200GJ2010PLC060478</p>
  //                       </div>
  //                   </div>
  //                   <div class="card">
  //                       <span class="icon">
  //                           <i class="fa-solid fa-location-dot"></i>
  //                       </span>
  //                       <div class="cardContent">
  //                           <p>801-803, PV Enclave, ICICI Bank Lane Road</p>
  //                           <p>Sindhubhavan Road, Ahmedabad - 380054</p>
  //                       </div>
  //                   </div>
  //               </div>
  //       </div>
  //   </body>
  //   </html>`

  //   const browser = await chromium.launch({
  //     headless: true,
  //   })
  //   const page = await browser.newPage()
  //   await page.setContent(htmlContent)
  //   await page.waitForSelector('.header img')
  //   await page.waitForSelector('.footer .icon')

  //   const pdfFilePath = path.join(
  //     __dirname,
  //     '../../public/Candidate_Assessment_Mail.pdf',
  //   )

  //   await page.waitForTimeout(2000)
  //   await page.pdf({
  //     path: pdfFilePath,
  //     format: 'Letter',
  //     printBackground: true,
  //   })
  //   await browser.close()

  //   const attachmentContent = fs.readFileSync(pdfFilePath)
  const emailOptions = {
    to: config.EMAIL_HR,
    from: config.MAIL_ADDRESS,
    subject: 'Candidate Assessment Mail',
    html: `<!DOCTYPE html>
        <html lang="en">
        <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Document</title>
        <style>
        body {
          font-family: Arial, sans-serif;
          background-color: #f0f0f0;
          color: #333;
      }
      
      .container {
          max-width: 800px;
          margin: 0 auto;
      }
      
      table {
          border-collapse: collapse;
          width: 100%;
          margin: 10px auto;
      }
      
      th,
      td {
          border: 1px solid #ccc;
          padding: 10px;
          text-align: left;
      }
      
      th {
          background-color: #f2f2f2;
      }
      
      .total-result {
          width: 100%;
          background-color: #f7f7f7;
          border-radius: 10px;
          margin-top: 40px;
      }
      
      .total-result-div {
          display: flex;
          justify-content: center;
          align-items: center;
          flex-direction: column;
          text-align: center; 
      }
      
      
      h3 {
          font-size: 1.1rem;
          font-family: sans-serif;
          color: green;
          margin-bottom: 10px; /* Add margin for separation */
      }
      
      li {
          padding: 10px;
          font-size: 18px;
      }
      
      /* Center Marks text */
      .total-result > ul > h3 {
          margin-bottom: 10px; /* Add margin for separation */
      }
      
      .candidate-info-div {
        display: flex;
        justify-content: center;
        align-items: center;
        flex-direction: column;
        text-align: center;
        margin-top: 20px; /* Add margin for separation from the table */
    }
    
    .candidate-info {
        text-align: center;
        margin-left:270px
    }
      
      /* Hide table borders in the total result */
      .total-result table,
      .total-result table th,
      .total-result table td {
          border: none;
      }
      
      @media only screen and (max-width: 768px) {
          .total-result > ul > li {
              width: 350px;
          }
      }

      @media only screen and (min-width: 320px) and (max-width: 768px) {
        .candidate-info {
            margin-left:200px
        }
    }
      
      
        </style>
       </head>
        <body>
       <div class="container">
<div>
      <div class="candidate-info-div">
                   <div class="candidate-info">
                   <p>Candidate Name: <strong>${name} ${lastname}</strong></p>
                   <p>Experience: <strong>${experience}</strong></p>
                   <p>Technology: <strong>${technology}</strong></p>
                   </div>
                   </div>
                    <table>
                   <tr>
                   <th>Question No</th>
                   <th style="background-color: #f2f2f2;">Question</th>
                   <th style="background-color: #f2f2f2;">Your answer</th>
                   <th style="background-color: #f2f2f2;">Correct Answers</th>  
                    </tr>
                     ${questions}
                    </table>

                     </div>
                 <div class="total-result-div">
                   <div class="total-result">
                      <ul>
                        <h3>Marks: ${Answered}/${Totalquestions}</h3>
                     <hr>
                 <table class="no-border">
                  <tr>
                  <td>Total number of questions:</td>
                  <td>${Totalquestions}</td>
                  </tr>
                  <tr>
                  <td>Number of answered questions:</td>
                  <td>${Answered + wrongAnswered}</td>
                  </tr>
                  <tr>
                  <td>Number of unanswered questions:</td>
                  <td>${Unanswered}</td>
                  </tr>
                  <tr>
                  <td>Number of Correct answered questions:</td>
                  <td>${Answered}</td>
                  </tr>
                  <tr>
                  <td>Passing Percentage:</td>
                  <td>${passingPercentage}%</td>
                  </tr>
                  <tr>
                  <td>Percentage:</td>
                  <td>${percentage}%</td>
                  </tr>
                  <tr>
                  <td>Result:</td>
                  <td>${PassStatus}</td>
                  </tr>
                  </table>
                  </ul>
                  </div>
                  </div>
                  </div>
                  </body>
                  </html>`,
    // attachments: [
    //   {
    //     filename: 'Candidate_Assessment_Mail',
    //     content: attachmentContent,
    //     encoding: 'base64',
    //     contentType: 'application/pdf',
    //   },
    // ],
  }
  return await sendTemplateMail(emailOptions)
}
