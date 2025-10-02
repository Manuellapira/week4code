import express from "express";
import dotenv from "dotenv";
import mongodb from "mongodb";

dotenv.config(); // Load environment variables from .env file

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// MongoDB connection setup
const client = new mongodb.MongoClient(process.env.MONGODB_URI);
const dbName = process.env.MONGODB_NAME || "blataditz-retail";
const db = client.db(dbName);
const customersCollection = db.collection("customers");

// Connect to MongoDB
async function connectToDatabase() {
  try {
    await client.connect();
    console.log("Connected to MongoDB");
  } catch (error) {
    console.error("Failed to connect to the database", error);
  }
}

// Routes
// Welcome route
app.get('/', (req, res) => {
  res.status(200).json({
    message: "Welcome to CS221"
  });
});

// Create new customer
app.post("/customers", async (req, res) => {
  try {
    const { username, email, password_hash, first_name, last_name } = req.body;
    if (!username || !email || !password_hash || !first_name || !last_name) {
      return res.status(400).json({
        message: "Missing required fields",
        details:
          "username, email, password_hash, first_name, last_name are required",
      });
    }

    const newCustomer = { ...req.body, created_at: new Date() };
    const result = await customersCollection.insertOne(newCustomer);

    res
      .status(201)
      .json({ message: "Customer created", customerId: result.insertedId });
  } catch (error) {
    res.status(500).json({
      message: "Error creating customer",
      details: error.message,
    });
  }
});

// Get all customers with optional query params
app.get("/customers", async (req, res) => {
  try {
    const { username, email } = req.query;
    let filter = {};

    if (username) filter.username = username;
    if (email) filter.email = email;

    const customers = await customersCollection.find(filter).toArray();
    res.status(200).json({ data: customers, count: customers.length });
  } catch (error) {
    res.status(500).json({
      message: "Error fetching customers",
      details: error.message,
    });
  }
});

// Get customer by ID
app.get("/customers/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongodb.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid customer ID" });
    }
    const customer = await customersCollection.findOne({
      _id: new mongodb.ObjectId(id),
    });
    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }
    res.status(200).json({ data: customer });
  } catch (error) {
    res.status(500).json({
      message: "Error fetching customer",
      details: error.message,
    });
  }
});

// Update customer by ID (empty for now, as per your provided code)
app.put("/customers/:id", async (req, res) => {
  // Placeholder for the update logic
  res.status(200).json({ message: "Customer update endpoint" });
});

// Connect to MongoDB and start the server
connectToDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
});
