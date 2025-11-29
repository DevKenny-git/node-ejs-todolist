const express = require('express');
const bodyParser = require('body-parser');
const mongoose = require('mongoose');
const date = require(__dirname + "/date.js");
const _ = require('lodash');
require("dotenv").config();


const app = express();
app.set("view engine", "ejs");
app.use(bodyParser.urlencoded({ extended: true}));
app.use(express.static('public'));

const mongodb = process.env.mongodb;

mongoose.connect(mongodb)
    .then(() => {
        console.log("DB connected successfully");
    })
    .catch(err=> {
        console.log(err);
    })

const itemsSchema = new mongoose.Schema({
    name: String,
})


const Item = mongoose.model("Item", itemsSchema);

const item1 = new Item({
    name: "Welcome to your todolist!"
})

const item2 = new Item({
    name: "Hit the + button to add a new item."
})


const item3 = new Item({
    name: "<-- Hit this to delete an item."
})

const listSchema = new mongoose.Schema({
    name: String,
    items: [itemsSchema]
})

const List = mongoose.model("List", listSchema)


const putInMany = async () => {
    try {
        await Item.insertMany([item1, item2, item3])
        console.log("Items inserted Successfully!")

    } catch (err) {
        console.log(err)
    }
}

// putInMany()



app.get('/', async (req, res) => {
    const foundItems = async () => {
        return await Item.find({});
    }
    const allFoundItems = await foundItems();
    if (allFoundItems.length === 0) {
        putInMany();
        res.redirect('/')
    } else {
        res.render('list', {listTitle: "Today", items: allFoundItems});
    }
});



app.post('/', async function(req, res) {
    let itemName = req.body.newItem;
    const listName = req.body.list;


    const item = new Item({
        name: itemName
    });
    if (listName === 'Today') {
        item.save();
        res.redirect("/")
        
    } else {
        const foundList = await List.findOne({name: listName}) 
        await foundList.items.push(item)
        foundList.save();
        res.redirect("/" + listName)
    }
})


app.post('/delete', async (req, res) => {
    try {
        const checkedItemId = req.body.checkbox;
        const listName = req.body.listName;

        if (listName === 'Today') {
            const deleteItem = async (item) => {
               await Item.findByIdAndDelete(item);
            }
        
            deleteItem(checkedItemId);
            res.redirect("/")
        } else {
            await List.findOneAndUpdate({name: listName}, {$pull: {items: {_id: checkedItemId}}})
            res.redirect("/" + listName);
        }
    

    } catch (err) {
        console.log(err);
    }
    

})


app.get("/:customListName", async (req, res) => {
    const customListName = _.capitalize(req.params.customListName);

    try {
        // check if list already exists
        let list = await List.findOne({name: customListName});

        if (!list) {
            list = new List({
                name: customListName,
                items:  [
                    { name: "Welcome to your todolist!"},
                    { name: "Hit the + button to add a new item." },
                    { name: "<-- Hit this to delete an item." }
                ]

            });
            await list.save()
        }
        res.render('list', {
            listTitle: list.name, 
            items: list.items
        });
    } catch (err) {
        console.log(err);
        res.status(500).send("Error loading list");
    }

});


app.post('/work', function(req, res) {
    let item = req.body.newItem;
    workItems.push(item);
    res.redirect('/work')
})


app.get('/about', function(req, res) {
    res.render('about');
})

app.listen(3000, function() {
    console.log('Server running on port 3000');
})




// OlrM6B9xb8OQpdgG

// 