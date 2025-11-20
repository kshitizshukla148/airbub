const express = require('express');
const app = express();
const mongoose = require('mongoose');
const Listing = require('./models/listing.js');
const path = require('path');
const methodOverride = require('method-override');
const ejsMate = require('ejs-mate');
const wrapAsync = require('./utils/wrapAsync.js');
const ExpressError = require('./utils/expressError.js');
const { error } = require('console');
const { listingSchema } = require('./schema.js');



const mongoURI = 'mongodb://127.0.0.1:27017/wanderlust';
main()
.then(() => {
    console.log('Connected to MongoDB');
}).catch((err) => {
    console.log('Failed to connect to MongoDB', err);
});

async function main() {
    await mongoose.connect(mongoURI);
}

app.get('/', (req, res) => {
    res.send('Hello World');
});

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));
app.engine('ejs', ejsMate);
app.use(express.static(path.join(__dirname, 'public')));

//index route to show all listings
app.get('/listings', async (req, res) => {
    const allListings = await Listing.find({});
    res.render('listings/index', { allListings });
 });


 //new route to show form to create a new listing
app.get('/listings/new', (req, res) => {
    res.render('listings/new');
});


 //show route to show details of a specific listing
    app.get('/listings/:id', async (req, res) => {
    const { id } = req.params;
    const listing = await Listing.findById(id);
    res.render('listings/show', { listing });
});


//create route to add a new listing to the database
app.post('/listings', wrapAsync(async (req, res) => {
    // let { title, description, price, Image, location, country } = req.body;
    let result= listingSchema.validateAsync(req.body);
    const newListing = new Listing(req.body.listing);
    
    await newListing.save();
    res.redirect(`/listings/${newListing._id}`);
  
}));

//edit route to show form to edit a listing
app.get('/listings/:id/edit', async (req, res) => {
    const { id } = req.params;
    const listing = await Listing.findById(id);
    res.render('listings/edit', { listing });
});

//update route to update a listing in the database
app.put('/listings/:id', async (req, res) => {
    const { id } = req.params;
    let listing= req.body.listing;
    await Listing.findByIdAndUpdate(id, req.body.listing);
    res.redirect(`/listings/${id}`);
});

//delete route to delete a listing from the database
app.delete('/listings/:id', async (req, res) => {
    const { id } = req.params;
    await Listing.findByIdAndDelete(id);
    res.redirect('/listings');
});



// app.all('*/', (req, res, next) => {
//     next(new ExpressError(404, 'Page Not Found'));
// });
app.use ((err, req, res, next) => {
    let{statusCode=500, message="something went wrong!"} = err;
    // res.render("error.ejs",{err})
    res.status(statusCode).render("error.ejs",{err});
    // res.send('Something went wrong: ' + err.message);
});
app.listen(8080, () => {
    console.log('Server is running on port 8080');
});