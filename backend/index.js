import express from "express";
import userRoutes from "./routes/userRoutes.js";
import blogRoutes from "./routes/blogRoutes.js";
import cookieparser from "cookie-parser";
import cors from "cors"

const app = express();
const PORT = 8000;


app.use(cors({
  origin: " http://localhost:3000",
  methods: ["POST" , "GET" , "PUT" , "PATCH"],
  credentials: true
}))

app.use(cookieparser());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Api is working fine");
});

app.use("/user", userRoutes);

app.use("/blog", blogRoutes);

app.listen(PORT, () => {
  console.log(`Server is listening on port- ${PORT}`);
});
