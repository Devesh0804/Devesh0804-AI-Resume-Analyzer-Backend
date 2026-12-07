import OpenAI from 'openai'
import {z} from 'zod'
import {zodTextFormat} from "openai/helpers/zod"
import dotenv from 'dotenv'
import { type } from 'os'
import puppeteer from 'puppeteer'
dotenv.config()




const ai = new OpenAI({
    apiKey: process.env.GROQ_API_KEY,
    baseURL: "https://api.groq.com/openai/v1"
})





const interviewReportSchema = z.object({
    matchScore: z.number().describe(
        "A score between 0 and 100 indicating how well the candidate matches the job description."
    ),

    technicalQuestions: z.array(
        z.object({
            question: z.string(),
            intention: z.string(),
            answer: z.string()
        })
    ),

    behavioralQuestions: z.array(
        z.object({
            question: z.string(),
            intention: z.string(),
            answer: z.string()
        })
    ),

    skillGaps: z.array(
        z.object({
            skill: z.string(),
            severity: z.enum(["low", "medium", "high"])
        })
    ),

    preparationPlan: z.array(
        z.object({
            day: z.number(),
            focus: z.string(),
            tasks: z.array(z.string())
        })
    ),

    title: z.string()
});

async function generateInterviewReport({
    resume,
    selfdescribe,
    jobDescription
}) {
    try {
        const prompt = `
        You are an experienced technical interviewer.

        Analyze the candidate and generate a detailed interview report.

        Resume: ${resume}
        Self Description: ${selfdescribe}
        Job Description: ${jobDescription}

        Generate relevant questions, explain their intentions,
        provide practical answers, identify skill gaps and
        create a realistic 7-day preparation plan.

        Do not invent candidate experience.
        `;

        const response = await ai.chat.completions.create({
            model: "openai/gpt-oss-120b",
            max_completion_tokens: 6000,

            messages: [
                {
                    role: "user",
                    content: prompt
                }
            ],

            response_format: {
                type: "json_schema",
                json_schema: {
                    name: "interview_report",
                    strict: true,
                    schema: {
                        type: "object",
                        properties: {
                            matchScore: {
                                type: "number"
                            },
                            title: {
                                type: "string"
                            },
                            technicalQuestions: {
                                type: "array",
                                items: {
                                    type: "object",
                                    properties: {
                                        question: { type: "string" },
                                        intention: { type: "string" },
                                        answer: { type: "string" }
                                    },
                                    required: [
                                        "question",
                                        "intention",
                                        "answer"
                                    ],
                                    additionalProperties: false
                                }
                            },
                            behavioralQuestions: {
                                type: "array",
                                items: {
                                    type: "object",
                                    properties: {
                                        question: { type: "string" },
                                        intention: { type: "string" },
                                        answer: { type: "string" }
                                    },
                                    required: [
                                        "question",
                                        "intention",
                                        "answer"
                                    ],
                                    additionalProperties: false
                                }
                            },
                            skillGaps: {
                                type: "array",
                                items: {
                                    type: "object",
                                    properties: {
                                        skill: { type: "string" },
                                        severity: {
                                            type: "string",
                                            enum: ["low", "medium", "high"]
                                        }
                                    },
                                    required: ["skill", "severity"],
                                    additionalProperties: false
                                }
                            },
                            preparationPlan: {
                                type: "array",
                                items: {
                                    type: "object",
                                    properties: {
                                        day: { type: "number" },
                                        focus: { type: "string" },
                                        tasks: {
                                            type: "array",
                                            items: { type: "string" }
                                        }
                                    },
                                    required: ["day", "focus", "tasks"],
                                    additionalProperties: false
                                }
                            }
                        },
                    
                        required: [
                            "matchScore",
                            "title",
                            "technicalQuestions",
                            "behavioralQuestions",
                            "skillGaps",
                            "preparationPlan"
                        ],
                 
                        additionalProperties: false
                    }
                }
            }
        });
      
       
//         Why do we need JSON.parse()?

// Because response.choices[0].message.content contains JSON as a string.
        const report = JSON.parse(
            response.choices[0].message.content
        );
// console.log(JSON.stringify(report,null,2));   
    //    Convert decimal score into percentage
        if(report.matchScore < 1 && report.matchScore > 0){
            report.matchScore = Math.round(report.matchScore * 100);
        }

     // Validate using your existing Zod schema
        const validatedReport = interviewReportSchema.parse(report);
       
        return validatedReport;

    } catch (error) {
        console.error("Groq API Error:", error);
        throw error;
    }
}


export async function generatePdfFromHTML(htmlContent) {
    let browser;

    try {
        browser = await puppeteer.launch({
            headless: true,
            executablePath: process.env.PUPPETEER_EXECUTABLE_PATH,
            args: [
                "--no-sandbox",
                "--disable-setuid-sandbox"
            ]
        });

        const page = await browser.newPage();

        // console.log("HTML length:", htmlContent.length);
        // console.log("HTML preview:", htmlContent.substring(0, 300));

         await page.setContent(htmlContent, {
            waitUntil: "domcontentloaded",
            timeout: 60000
        });

        const pdfBuffer = await page.pdf({
            format: "A4",
            printBackground: true,
            margin: {
                top: "20mm",
                bottom: "20mm",
                left: "15mm",
                right: "15mm"
            }
        });

        return pdfBuffer;

    } finally {
        if (browser) {
            await browser.close();
        }
    }
}



export async function generateResumePdf({   
    resume,
    selfdescribe,
    jobDescription
}){
    
    const resumePdfSchema = z.object({
        html: z.string().describe("The HTML content of the resume which can be converted to PDF using any library like puppeteer")
    })

    const prompt = `Generate resume for a candidate with the following details:
                        Resume: ${resume}
                        Self Description: ${selfdescribe}
                        Job Description: ${jobDescription}

                        the response should be a JSON object with a single field "html" which contains the HTML content of the resume which can be converted to PDF using any library like puppeteer.
                        The resume should be tailored for the given job description and should highlight the candidate's strengths and relevant experience. The HTML content should be well-formatted and structured, making it easy to read and visually appealing.
                        The content of resume should be not sound like it's generated by AI and should be as close as possible to a real human-written resume.
                        you can highlight the content using some colors or different font styles but the overall design should be simple and professional.
                        The content should be ATS friendly, i.e. it should be easily parsable by ATS systems without losing important information.
                        The resume should not be so lengthy, it should ideally be 1-2 pages long when converted to PDF. Focus on quality rather than quantity and make sure to include all the relevant information that can increase the candidate's chances of getting an interview call for the given job description.
                    `

    const response = await ai.chat.completions.create({
                    model: "openai/gpt-oss-120b",
                    messages :[
                        {
                           role : "user",
                           content :prompt
                        }
                    ],
                    response_format : {
                        type: "json_object"
                    }
                    }) 
    const result = JSON.parse(response.choices[0].message.content)
  
    const JsonContent = resumePdfSchema.parse(result);
    
    const pdfBuffer = await generatePdfFromHTML(JsonContent.html)

    return pdfBuffer
            
}
export default generateInterviewReport



























// import { GoogleGenAI } from "@google/genai";
// import z from "zod";
// import zodToJsonSchema from "zod-to-json-schema";

// import dotenv from 'dotenv'
// dotenv.config()

// const ai = new GoogleGenAI({
//     apiKey: process.env.GOOGLE_GENAI_API_KEY
// })

// const interviewReportSchema = z.object({
// matchScore: z.number().describe("A score between 0 and 100 indicating how well the candidate's profile matches the job describe"),
//     technicalQuestions: z.array(z.object({
//         question: z.string().describe("The technical question can be asked in the interview"),
//         intention: z.string().describe("The intention of interviewer behind asking this question"),
//         answer: z.string().describe("How to answer this question, what points to cover, what approach to take etc.")
//     })).describe("Technical questions that can be asked in the interview along with their intention and how to answer them"),
//     behavioralQuestions: z.array(z.object({
//         question: z.string().describe("The technical question can be asked in the interview"),
//         intention: z.string().describe("The intention of interviewer behind asking this question"),
//         answer: z.string().describe("How to answer this question, what points to cover, what approach to take etc.")
//     })).describe("Behavioral questions that can be asked in the interview along with their intention and how to answer them"),
//     skillGaps: z.array(z.object({
//         skill: z.string().describe("The skill which the candidate is lacking"),
//         severity: z.enum([ "low", "medium", "high" ]).describe("The severity of this skill gap, i.e. how important is this skill for the job and how much it can impact the candidate's chances")
//     })).describe("List of skill gaps in the candidate's profile along with their severity"),
//     preparationPlan: z.array(z.object({
//         day: z.number().describe("The day number in the preparation plan, starting from 1"),
//         focus: z.string().describe("The main focus of this day in the preparation plan, e.g. data structures, system design, mock interviews etc."),
//         tasks: z.array(z.string()).describe("List of tasks to be done on this day to follow the preparation plan, e.g. read a specific book or article, solve a set of problems, watch a video etc.")
//     })).describe("A day-wise preparation plan for the candidate to follow in order to prepare for the interview effectively"),
//     title: z.string().describe("The title of the job for which the interview report is generated"),

// })

// async function generateInterviewReport({ resume, selfdescribe, jobDescription }) {


    
//     const prompt = `Generate an interview report for a candidate with the following details:
//                         Resume: ${resume}
//                         Self Description: ${selfdescribe}
//                         Job Description: ${jobDescription}`



//     const response = await ai.models.generateContent({
//         model: "gemini-3-flash-lite",
//         contents: prompt,
//         config: {
//             responseMimeType: "application/json",
//             responseSchema: zodToJsonSchema(interviewReportSchema),
//         }
//     })

//     console.log(response.text);

// }


// export default generateInterviewReport