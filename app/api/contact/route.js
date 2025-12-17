import { NextResponse } from "next/server";
import { connectDB } from "@/dbcontext/db.js";
import Contact from "@/models/Contact.js";
import nodemailer from "nodemailer";

export async function POST(req) {
  try {
    const body = await req.json();
    const { name, email, mobile, service, description, location } = body;

    // 1️⃣ Connect DB
    await connectDB();

    // 2️⃣ Save to MongoDB
    const newContact = await Contact.create({
      name,
      email,
      mobile,
      service,
      description,
      location,
    });

    // 3️⃣ Send Email
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: process.env.ADMIN_EMAIL,
      subject: "New Contact Form Submission",
      html: `
        <h3>New User Enquiry</h3>
        <p><b>Name:</b> ${name}</p>
        <p><b>Email:</b> ${email}</p>
        <p><b>Mobile:</b> ${mobile}</p>
        <p><b>Service:</b> ${service}</p>
        <p><b>Location:</b> ${location}</p>
        <p><b>Description:</b> ${description}</p>
      `,
    });

    return NextResponse.json(
      { message: "Form submitted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 }
    );
  }
}
