// const express = require("express");
// const app = express();
// const { MongoClient } = require("mongodb");
// const PORT = process.env.PORT || 8000;

// // Initialize middleware
// // we use to have to install body parser but now it is a built in middleware
// // function of express. It parses incoming JSON payload
// app.use(express.json({ extended: false }));

// const withDB = async (operations, res) => {
//   try {
//     // const client = await MongoClient.connect("mongodb://localhost:27017");
//     // const db = client.db("mernblog");
//     const client = await MongoClient.connect("mongodb://127.0.0.1:27017");
//     const db = client.db("ajayblogdb"); // You can give any name you want

//     await operations(db);
//     client.close();
//   } catch (error) {
//     res.status(500).json({ message: "Error connecting to database", error });
//   }
// };

// app.get("/api/articles/:name", async (req, res) => {
//   withDB(async (db) => {
//     const articleName = req.params.name;
//     const articleInfo = await db
//       .collection("articles")
//       .findOne({ name: articleName });
//     res.status(200).json(articleInfo);
//   }, res);
// });

// app.post("/api/articles/:name/add-comments", (req, res) => {
//   const { username, text } = req.body;
//   const articleName = req.params.name;

//   withDB(async (db) => {
//     const articleInfo = await db
//       .collection("articles")
//       .findOne({ name: articleName });
//     await db.collection("articles").updateOne(
//       { name: articleName },
//       {
//         $set: {
//           comments: articleInfo.comments.concat({ username, text }),
//         },
//       }
//     );
//     const updateAricleInfo = await db
//       .collection("articles")
//       .findOne({ name: articleName });
//     res.status(200).json(updateAricleInfo);
//   }, res);
// });

// app.listen(PORT, () => console.log(`Server started at port ${PORT}`));

// server.js
const express = require("express");
const { MongoClient } = require("mongodb");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 8000;
const DB_URL = "mongodb://127.0.0.1:27017";
const DB_NAME = "ajayblogdb";

app.use(cors());
app.use(express.json());

let db; // Global DB connection

// Connect to MongoDB once and reuse
const connectToDB = async () => {
  if (!db) {
    const client = new MongoClient(DB_URL, {
      useUnifiedTopology: true,
    });
    await client.connect();
    db = client.db(DB_NAME);
    console.log("✅ Connected to MongoDB");
  }
};

// Middleware to ensure DB connection is established
const withDB = async (operations, res) => {
  try {
    await connectToDB();
    await operations(db);
  } catch (error) {
    res.status(500).json({ message: "❌ Error connecting to DB", error });
  }
};

// GET article details by name
app.get("/api/articles/:name", (req, res) => {
  withDB(async (db) => {
    const articleName = req.params.name;
    const articleInfo = await db
      .collection("articles")
      .findOne({ name: articleName });

    if (!articleInfo) {
      res.status(404).json({ message: "❌ Article not found" });
    } else {
      res.status(200).json(articleInfo);
    }
  }, res);
});

// POST add a comment to an article
app.post("/api/articles/:name/add-comment", (req, res) => {
  const { username, text } = req.body;
  const articleName = req.params.name;

  withDB(async (db) => {
    const articlesCollection = db.collection("articles");

    const article = await articlesCollection.findOne({ name: articleName });

    if (!article) {
      await articlesCollection.insertOne({
        name: articleName,
        title: "",
        content: [],
        comments: [{ username, text }],
      });
    } else {
      await articlesCollection.updateOne(
        { name: articleName },
        { $push: { comments: { username, text } } }
      );
    }

    const updatedArticle = await articlesCollection.findOne({
      name: articleName,
    });

    res.status(200).json(updatedArticle);
  }, res);
});

// POST insert multiple articles
app.post("/api/articles", (req, res) => {
  const { articles } = req.body;

  withDB(async (db) => {
    await db.collection("articles").insertMany(articles);
    res.status(200).json({ message: "✅ Articles inserted successfully!" });
  }, res);
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});

