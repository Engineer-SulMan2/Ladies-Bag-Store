const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({

    name:{
        type:String,
        required:true
    },

    brand:{
        type:String,
        required:true
    },

    category:{
        type:String,
        required:true
    },

    collection:{
        type:String,
        enum:["Luxury","Premium","New Arrival","Best Seller","Office Bags"],
        default:null
    },

    shortDescription:{
    type:String,
    required:true,
    maxlength:150
},


    description:{
        type:String
    },

    image:{
        type:String
    },

    // Additional gallery photos shown alongside the main image
    images:[{
        type:String
    }],

    price:{
        type:Number,
        required:true
    },

    onSale:{
        type:Boolean,
        default:false
    },

    discountPercent:{
        type:Number,
        default:0,
        min:0,
        max:90
    },

    stock:{
        type:Number,
        default:0
    },

    rating:{
        type:Number,
        default:5
    }

},{
    timestamps:true
});

// Automatically calculated discounted price when the product is on sale
productSchema.virtual("salePrice").get(function () {

    if (!this.onSale || !this.discountPercent) {
        return this.price;
    }

    const discounted = this.price - (this.price * this.discountPercent / 100);

    return Math.round(discounted);

});

module.exports = mongoose.model("Product",productSchema);