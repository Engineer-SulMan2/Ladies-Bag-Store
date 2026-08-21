const Category = require("../models/Category");

exports.getCategories = async(req,res)=>{

    const categories = await Category.find();

    res.render("categories",{

        categories

    });

};

exports.addCategory = async(req,res)=>{

    await Category.create(req.body);

    res.redirect("/categories");

};

exports.collectionsPage = async (req, res) => {

    try {

        const categories = await Category.find();

        res.render("collections", {
            categories
        });

    } catch (err) {

        console.log(err);

        res.render("collections", {
            categories: []
        });

    }
    
};