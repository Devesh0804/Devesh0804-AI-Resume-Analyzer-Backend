import mongoose from 'mongoose'
import { type } from 'os'



const technicalQuestionsSchema = new mongoose.Schema({
    question:{
        type:String,
        require : [true,"Technical Question is required"]
    },
    intention :{
        type :String,
        required:[true,"Answer is required"]
    },
    answer :{
        type :String,
        required :[true ,"Answer is required"]
    }
},{_id:false}
)


const behavioralQuestionsSchema = new mongoose.Schema({
    question:{
        type:String,
        require : [true,"Behavioural Question is required"]
    },
    intention :{
        type :String,
        required:[true,"Answer is required"]
    },
    answer :{
        type :String,
        required :[true ,"Answer is required"]
    }
},{_id:false}
)

const skillGapSchema = new mongoose.Schema({
    skill :{
        type :String,
         require : true
    },
    severity:{
        type:String,
        enum : ["low","medium","high"]
    }
},{_id:false})



const preparationPlanSchema = new mongoose.Schema({
    day :{
        type:Number,
        require : true
    },
    focus:{
        type :String,
        require : true
    },
    tasks:[
        { 
            type : String,
          require:true

        }
    ]
})

const interviewReportSchema = new mongoose.Schema({
    jobDescription :{
        type : String,
        require : true
    },
    resume:{
        type:String
    },  
    self_description :{
        type:String
    },
     matchScore :{
        type:Number,
        min:0,
        max:100
    },
    technicalQuestions :[technicalQuestionsSchema],
    behavioralQuestions :[behavioralQuestionsSchema],
    skillGaps :[skillGapSchema],
    preparationPlan :[preparationPlanSchema],
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"users"
    },
    title:{
        type:String,
        required:true
    }

    
})



const interviewReportModel = mongoose.model("interviewreport",interviewReportSchema)


export default interviewReportModel


// geminiResponseSchema = {
//     type: "object",
//     properties: {
//         matchScore: { type: "number" },
//         technicalQuestions: {
//             type: "array",
//             items: {
//                 type: "object",
//                 properties: {
//                     question:  { type: "string" },
//                     intention: { type: "string" },
//                     answer:    { type: "string" }
//                 },
//                 required: ["question", "intention", "answer"]
//             }
//         },
//         behavioralQuestions: {
//             type: "array",
//             items: {
//                 type: "object",
//                 properties: {
//                     question:  { type: "string" },
//                     intention: { type: "string" },
//                     answer:    { type: "string" }
//                 },
//                 required: ["question", "intention", "answer"]
//             }
//         },
//         skillGaps: {
//             type: "array",
//             items: {
//                 type: "object",
//                 properties: {
//                     skill:    { type: "string" },
//                     severity: { type: "string", enum: ["low", "medium", "high"] }
//                 },
//                 required: ["skill", "severity"]
//             }
//         },
//         preparationPlan: {
//             type: "array",
//             items: {
//                 type: "object",
//                 properties: {
//                     day:   { type: "number" },
//                     focus: { type: "string" },
//                     tasks: { type: "array", items: { type: "string" } }
//                 },
//                 required: ["day", "focus", "tasks"]
//             }
//         }
//     },
//     required: ["matchScore", "technicalQuestions", "behavioralQuestions", "skillGaps", "preparationPlan"]
// };