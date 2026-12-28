const mongoose = require('mongoose');

function connectdb(){
    mongoose.connect(process.env.MONGODB_URL)
    .then(()=>{
        console.log("connected to mongodb")
    })
    .catch((err)=>{
        console.log("err : ", err)
    })
}

module.exports = connectdb