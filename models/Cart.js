const mongoose = require("mongoose");

const cartSchema = new mongoose.Schema({

    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"
    },

    product:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Product",
        required:true
    },

    quantity:{
        type:Number,
        default:1
    },

    // Used by the abandoned-cart reminder job so we never email
    // the same customer twice about the same idle cart item.
    reminderSent:{
        type:Boolean,
        default:false
    }

},{
    timestamps:true
});

module.exports = mongoose.model("Cart",cartSchema);