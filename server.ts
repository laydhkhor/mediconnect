import { createServer } from "http";
import { parse } from "url";
import next from "next";
import { Server } from "socket.io";
import express from "express";

const dev = process.env.NODE_ENV !== "production";
const hostname = "localhost";
const port = 3000;

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const server = express();
  const httpServer = createServer(server);
  const io = new Server(httpServer, {
    path: "/socket.io",
  });

  // Simple in-memory storage for demo
  const db = {
    appointments: [] as any[],
    prescriptions: [] as any[],
    listedServices: [] as any[],
    availability: [
      { day: "Monday", slots: ["09:00", "10:00", "11:00", "14:00", "15:00"] },
      { day: "Tuesday", slots: ["09:00", "10:00", "11:00", "14:00", "15:00"] },
      { day: "Wednesday", slots: ["09:00", "10:00", "11:00", "14:00", "15:00"] },
      { day: "Thursday", slots: ["09:00", "10:00", "11:00", "14:00", "15:00"] },
      { day: "Friday", slots: ["09:00", "10:00", "11:00", "14:00", "15:00"] },
    ],
    users: [
      { id: "doc1", name: "Dr. Sarah Mitchell", role: "doctor", email: "doctor@mediconnect.com", password: "password", specialization: "General Physician" },
      { id: "pat1", name: "John Doe", role: "patient", email: "patient@mediconnect.com", password: "password" },
    ]
  };

  io.on("connection", (socket) => {
    console.log("Client connected:", socket.id);
    
    // Send initial data
    socket.emit("services-updated", db.listedServices);

    socket.on("join-room", (room) => {
      socket.join(room);
      console.log(`Socket ${socket.id} joined room ${room}`);
    });

    socket.on("book-appointment", (data) => {
      const newAppointment = { ...data, id: Date.now().toString(), status: "pending" };
      db.appointments.push(newAppointment);
      io.emit("appointment-updated", db.appointments);
      io.to("doctor-room").emit("new-notification", { message: "New appointment request!" });
    });

    socket.on("update-appointment-status", (data) => {
      const { id, status } = data;
      const index = db.appointments.findIndex(a => a.id === id);
      if (index !== -1) {
        db.appointments[index].status = status;
        io.emit("appointment-updated", db.appointments);
        io.to("patient-room").emit("new-notification", { message: `Appointment ${status}!` });
      }
    });

    socket.on("update-appointment-schedule", (data) => {
      const { id, date, slot } = data;
      const index = db.appointments.findIndex(a => a.id === id);
      if (index !== -1) {
        db.appointments[index].date = date;
        db.appointments[index].slot = slot;
        io.emit("appointment-updated", db.appointments);
        io.to("patient-room").emit("new-notification", { message: "Your appointment schedule has been updated!" });
      }
    });

    socket.on("create-prescription", (data) => {
      const newPrescription = { ...data, id: Date.now().toString(), date: new Date().toISOString() };
      db.prescriptions.push(newPrescription);
      io.emit("prescription-updated", db.prescriptions);
      io.to("patient-room").emit("new-notification", { message: "New prescription issued!" });
    });

    socket.on("update-availability", (data) => {
      // In a real app, we'd update the DB. For now, just broadcast.
      io.emit("availability-updated", data);
    });

    socket.on("add-service", (service) => {
      if (!db.listedServices.find(s => s.id === service.id)) {
        db.listedServices.push(service);
        io.emit("services-updated", db.listedServices);
      }
    });

    socket.on("remove-service", (serviceId) => {
      db.listedServices = db.listedServices.filter(s => s.id !== serviceId);
      io.emit("services-updated", db.listedServices);
    });

    socket.on("disconnect", () => {
      console.log("Client disconnected");
    });
  });

  server.all(/.*/, (req, res) => {
    const parsedUrl = parse(req.url!, true);
    handle(req, res, parsedUrl);
  });

  httpServer.listen(port, () => {
    console.log(`> Ready on http://${hostname}:${port}`);
  });
});
