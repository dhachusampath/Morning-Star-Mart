const mongoose = require('mongoose');

const productSEOSchema = new mongoose.Schema({
product:{
  type:mongoose.Schema.Types.ObjectId,
  ref:"MorningMartProduct",
  required:true,
  unique:true,
},
metaTitle:{type:String},
metaDescription:{type:String}
})


module.exports = mongoose.model("ProductSEO",productSEOSchema);
