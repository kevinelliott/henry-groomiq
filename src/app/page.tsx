"use client";

import { useState, useEffect, useCallback, useMemo } from "react";

// ====== TYPES ======
interface Client {
  id: string;
  name: string;
  petName: string;
  breed: string;
  phone: string;
  email: string;
  notes: string;
  createdAt: string;
}

interface Appointment {
  id: string;
  clientId: string;
  date: string;
  services: string[];
  groomTimeMinutes: number;
  revenue: number;
  productCost: number;
  coatCondition: "excellent" | "good" | "fair" | "matted" | "severely_matted";
  notes: string;
  aftercareNotes: string;
  nextRecommendedWeeks: number;
}

interface BreedProfile {
  name: string;
  category: "double_coat" | "wire_coat" | "curly_coat" | "smooth_coat" | "long_coat" | "hairless";
  avgGroomMinutes: number;
  recommendedWeeks: number;
  commonServices: string[];
  mattingRisk: "low" | "medium" | "high";
  temperamentNote: string;
}

// ====== BREED DATABASE ======
const BREED_PROFILES: BreedProfile[] = [
  { name: "Goldendoodle", category: "curly_coat", avgGroomMinutes: 150, recommendedWeeks: 6, commonServices: ["Full groom", "Dematting", "Sanitary trim"], mattingRisk: "high", temperamentNote: "Usually friendly, may wiggle during face trim" },
  { name: "Golden Retriever", category: "double_coat", avgGroomMinutes: 90, recommendedWeeks: 8, commonServices: ["Bath & brush", "Deshedding", "Nail trim"], mattingRisk: "medium", temperamentNote: "Generally easy, enjoys water" },
  { name: "Poodle (Standard)", category: "curly_coat", avgGroomMinutes: 120, recommendedWeeks: 4, commonServices: ["Full groom", "Face/feet/tail", "Topknot"], mattingRisk: "high", temperamentNote: "Smart but can be nervous with new groomers" },
  { name: "Shih Tzu", category: "long_coat", avgGroomMinutes: 75, recommendedWeeks: 4, commonServices: ["Full groom", "Face trim", "Topknot"], mattingRisk: "high", temperamentNote: "May be dramatic about face work" },
  { name: "Yorkshire Terrier", category: "long_coat", avgGroomMinutes: 60, recommendedWeeks: 4, commonServices: ["Full groom", "Sanitary trim", "Ear cleaning"], mattingRisk: "medium", temperamentNote: "Small but feisty, handle gently" },
  { name: "Labrador Retriever", category: "double_coat", avgGroomMinutes: 60, recommendedWeeks: 8, commonServices: ["Bath & brush", "Deshedding", "Nail trim"], mattingRisk: "low", temperamentNote: "Easy-going, loves treats" },
  { name: "German Shepherd", category: "double_coat", avgGroomMinutes: 75, recommendedWeeks: 8, commonServices: ["Deshedding", "Bath & brush", "Nail trim"], mattingRisk: "low", temperamentNote: "Can be protective, build trust first" },
  { name: "Cocker Spaniel", category: "long_coat", avgGroomMinutes: 90, recommendedWeeks: 6, commonServices: ["Full groom", "Ear cleaning", "Sanitary trim"], mattingRisk: "high", temperamentNote: "Sensitive ears, be gentle" },
  { name: "Bichon Frise", category: "curly_coat", avgGroomMinutes: 90, recommendedWeeks: 4, commonServices: ["Full groom", "Scissor finish", "Face round"], mattingRisk: "high", temperamentNote: "Usually happy, enjoys attention" },
  { name: "Bernese Mountain Dog", category: "double_coat", avgGroomMinutes: 120, recommendedWeeks: 8, commonServices: ["Bath & brush", "Deshedding", "Nail trim"], mattingRisk: "medium", temperamentNote: "Gentle giant, may need table assistance" },
  { name: "Maltese", category: "long_coat", avgGroomMinutes: 60, recommendedWeeks: 4, commonServices: ["Full groom", "Face trim", "Tear stain care"], mattingRisk: "high", temperamentNote: "Delicate, handle with care" },
  { name: "Cavalier King Charles", category: "long_coat", avgGroomMinutes: 60, recommendedWeeks: 6, commonServices: ["Bath & brush", "Ear trim", "Sanitary trim"], mattingRisk: "medium", temperamentNote: "Sweet and cooperative" },
  { name: "Schnauzer (Mini)", category: "wire_coat", avgGroomMinutes: 75, recommendedWeeks: 6, commonServices: ["Hand strip/clip", "Beard trim", "Eyebrow shape"], mattingRisk: "medium", temperamentNote: "Can be vocal, stay confident" },
  { name: "Husky", category: "double_coat", avgGroomMinutes: 90, recommendedWeeks: 10, commonServices: ["Deshedding", "Bath & blow", "Nail trim"], mattingRisk: "low", temperamentNote: "Dramatic about dryer, may howl" },
  { name: "Pomeranian", category: "double_coat", avgGroomMinutes: 60, recommendedWeeks: 6, commonServices: ["Bath & brush", "Outline trim", "Sanitary trim"], mattingRisk: "medium", temperamentNote: "Tiny but bold, watch for nipping" },
  { name: "Australian Shepherd", category: "double_coat", avgGroomMinutes: 90, recommendedWeeks: 8, commonServices: ["Deshedding", "Bath & brush", "Feather trim"], mattingRisk: "medium", temperamentNote: "High energy, keep moving" },
  { name: "Doodle Mix", category: "curly_coat", avgGroomMinutes: 135, recommendedWeeks: 6, commonServices: ["Full groom", "Dematting", "Sanitary trim"], mattingRisk: "high", temperamentNote: "Varies widely, assess each dog" },
  { name: "French Bulldog", category: "smooth_coat", avgGroomMinutes: 30, recommendedWeeks: 8, commonServices: ["Bath", "Nail trim", "Wrinkle clean"], mattingRisk: "low", temperamentNote: "Easy groom, watch breathing in heat" },
  { name: "Chihuahua", category: "smooth_coat", avgGroomMinutes: 25, recommendedWeeks: 8, commonServices: ["Bath", "Nail trim", "Ear cleaning"], mattingRisk: "low", temperamentNote: "Tiny, may shiver — keep warm" },
  { name: "Other / Mixed", category: "double_coat", avgGroomMinutes: 75, recommendedWeeks: 6, commonServices: ["Bath & brush", "Nail trim", "Ear cleaning"], mattingRisk: "medium", temperamentNote: "Assess coat type individually" },
];

const SERVICES = [
  "Full groom", "Bath & brush", "Deshedding", "Dematting", "Sanitary trim",
  "Face trim", "Nail trim", "Ear cleaning", "Teeth brushing", "Anal glands",
  "Flea treatment", "Medicated bath", "Blueberry facial", "Paw balm",
  "Creative color", "Hand stripping", "Scissor finish", "Puppy intro groom",
];

const COAT_CONDITIONS = [
  { value: "excellent", label: "Excellent — Well-maintained, no tangles", color: "var(--success)" },
  { value: "good", label: "Good — Minor tangles, mostly brushed", color: "var(--info)" },
  { value: "fair", label: "Fair — Moderate tangles, needs extra work", color: "var(--warning)" },
  { value: "matted", label: "Matted — Significant matting, extra time needed", color: "var(--danger)" },
  { value: "severely_matted", label: "Severely Matted — Humanitarian shave-down likely", color: "#8b0000" },
];

// ====== SAMPLE DATA ======
function generateSampleData(): { clients: Client[], appointments: Appointment[] } {
  const clients: Client[] = [
    { id: "c1", name: "Sarah Mitchell", petName: "Luna", breed: "Goldendoodle", phone: "(555) 123-4567", email: "sarah@example.com", notes: "Prefers teddy bear cut, sensitive paws", createdAt: "2025-09-15" },
    { id: "c2", name: "James Peterson", petName: "Max", breed: "Golden Retriever", phone: "(555) 234-5678", email: "james@example.com", notes: "Sheds heavily, needs extra deshedding", createdAt: "2025-08-01" },
    { id: "c3", name: "Emily Chen", petName: "Coco", breed: "Poodle (Standard)", phone: "(555) 345-6789", email: "emily@example.com", notes: "Show cut maintenance, very particular", createdAt: "2025-10-01" },
    { id: "c4", name: "Mike Torres", petName: "Bella", breed: "Shih Tzu", phone: "(555) 456-7890", email: "mike@example.com", notes: "Gets matted between visits, needs education", createdAt: "2025-11-01" },
    { id: "c5", name: "Lisa Wang", petName: "Charlie", breed: "Labrador Retriever", phone: "(555) 567-8901", email: "lisa@example.com", notes: "Easy dog, loves bath time", createdAt: "2025-07-15" },
    { id: "c6", name: "David Kim", petName: "Daisy", breed: "Bernese Mountain Dog", phone: "(555) 678-9012", email: "david@example.com", notes: "Large dog, book double slot", createdAt: "2025-12-01" },
    { id: "c7", name: "Rachel Adams", petName: "Milo", breed: "Bichon Frise", phone: "(555) 789-0123", email: "rachel@example.com", notes: "Scissor finish only, no clippers on body", createdAt: "2025-06-01" },
    { id: "c8", name: "Tom Hayes", petName: "Rocky", breed: "Schnauzer (Mini)", phone: "(555) 890-1234", email: "tom@example.com", notes: "Hand strip preferred when possible", createdAt: "2025-09-01" },
  ];

  const now = new Date();
  const appointments: Appointment[] = [
    // Luna (Goldendoodle) - regular, on schedule
    { id: "a1", clientId: "c1", date: daysAgo(now, 7), services: ["Full groom", "Dematting", "Nail trim"], groomTimeMinutes: 140, revenue: 120, productCost: 12, coatCondition: "good", notes: "Minor matting behind ears", aftercareNotes: "Brush 3x/week, focus behind ears and legs", nextRecommendedWeeks: 6 },
    { id: "a2", clientId: "c1", date: daysAgo(now, 49), services: ["Full groom", "Nail trim", "Teeth brushing"], groomTimeMinutes: 130, revenue: 115, productCost: 14, coatCondition: "excellent", notes: "Beautiful coat", aftercareNotes: "Keep up the great brushing!", nextRecommendedWeeks: 6 },
    { id: "a3", clientId: "c1", date: daysAgo(now, 91), services: ["Full groom", "Dematting", "Sanitary trim"], groomTimeMinutes: 160, revenue: 135, productCost: 15, coatCondition: "matted", notes: "Came in very matted, 30 extra min", aftercareNotes: "MUST brush every other day — recommend slicker brush + steel comb", nextRecommendedWeeks: 5 },
    // Max (Golden) - overdue by 4 weeks
    { id: "a4", clientId: "c2", date: daysAgo(now, 84), services: ["Bath & brush", "Deshedding", "Nail trim"], groomTimeMinutes: 80, revenue: 75, productCost: 10, coatCondition: "good", notes: "Heavy shedding season", aftercareNotes: "Weekly brushing minimum during shedding season", nextRecommendedWeeks: 8 },
    { id: "a5", clientId: "c2", date: daysAgo(now, 168), services: ["Bath & brush", "Deshedding", "Nail trim"], groomTimeMinutes: 85, revenue: 75, productCost: 10, coatCondition: "fair", notes: "Undercoat packed", aftercareNotes: "Consider more frequent visits during spring/fall", nextRecommendedWeeks: 8 },
    // Coco (Poodle) - on schedule, premium client
    { id: "a6", clientId: "c3", date: daysAgo(now, 14), services: ["Full groom", "Face/feet/tail", "Teeth brushing", "Blueberry facial"], groomTimeMinutes: 135, revenue: 165, productCost: 22, coatCondition: "excellent", notes: "Show prep, topknot maintained", aftercareNotes: "Daily brushing essential for show coat. Next show prep appointment in 3 weeks.", nextRecommendedWeeks: 4 },
    { id: "a7", clientId: "c3", date: daysAgo(now, 42), services: ["Full groom", "Face/feet/tail", "Scissor finish"], groomTimeMinutes: 140, revenue: 160, productCost: 20, coatCondition: "excellent", notes: "Continental clip maintenance", aftercareNotes: "Coat in beautiful condition. Continue daily maintenance.", nextRecommendedWeeks: 4 },
    // Bella (Shih Tzu) - chronically matted, overdue
    { id: "a8", clientId: "c4", date: daysAgo(now, 56), services: ["Full groom", "Dematting", "Ear cleaning"], groomTimeMinutes: 100, revenue: 85, productCost: 8, coatCondition: "matted", notes: "Matted again — owner not brushing", aftercareNotes: "⚠️ IMPORTANT: Brush DAILY. If not possible, consider shorter maintenance cut to prevent suffering.", nextRecommendedWeeks: 4 },
    { id: "a9", clientId: "c4", date: daysAgo(now, 84), services: ["Full groom", "Dematting"], groomTimeMinutes: 110, revenue: 90, productCost: 9, coatCondition: "severely_matted", notes: "Had to shave down — owner was upset but necessary", aftercareNotes: "Shave-down was medically necessary. Please maintain shorter cut going forward or commit to daily brushing.", nextRecommendedWeeks: 4 },
    // Charlie (Lab) - easy, on schedule
    { id: "a10", clientId: "c5", date: daysAgo(now, 21), services: ["Bath & brush", "Nail trim", "Ear cleaning"], groomTimeMinutes: 45, revenue: 55, productCost: 6, coatCondition: "excellent", notes: "Best boy, easiest groom", aftercareNotes: "Charlie is in great shape. See you in 8 weeks!", nextRecommendedWeeks: 8 },
    // Daisy (Berner) - new client, one visit
    { id: "a11", clientId: "c6", date: daysAgo(now, 35), services: ["Bath & brush", "Deshedding", "Nail trim"], groomTimeMinutes: 130, revenue: 110, productCost: 18, coatCondition: "fair", notes: "First visit, very large dog, needed two people for lift", aftercareNotes: "Weekly brushing is crucial for Berners. Focus on feathering and behind ears. Consider a deshedding treatment every 8 weeks.", nextRecommendedWeeks: 8 },
    // Milo (Bichon) - regular, profitable
    { id: "a12", clientId: "c7", date: daysAgo(now, 10), services: ["Full groom", "Scissor finish", "Teeth brushing"], groomTimeMinutes: 95, revenue: 105, productCost: 12, coatCondition: "excellent", notes: "Owner maintains beautifully", aftercareNotes: "Gorgeous coat as always. Keep up the daily brushing.", nextRecommendedWeeks: 4 },
    { id: "a13", clientId: "c7", date: daysAgo(now, 38), services: ["Full groom", "Scissor finish", "Blueberry facial"], groomTimeMinutes: 90, revenue: 110, productCost: 14, coatCondition: "excellent", notes: "Perfect condition", aftercareNotes: "Milo's coat is in show-quality condition.", nextRecommendedWeeks: 4 },
    { id: "a14", clientId: "c7", date: daysAgo(now, 66), services: ["Full groom", "Scissor finish"], groomTimeMinutes: 85, revenue: 100, productCost: 11, coatCondition: "good", notes: "Slight matting on belly", aftercareNotes: "Pay extra attention to belly and inner legs when brushing.", nextRecommendedWeeks: 4 },
    // Rocky (Schnauzer) - sporadic
    { id: "a15", clientId: "c8", date: daysAgo(now, 42), services: ["Hand stripping", "Beard trim", "Nail trim"], groomTimeMinutes: 90, revenue: 95, productCost: 8, coatCondition: "good", notes: "Hand strip went well", aftercareNotes: "Hand stripping maintains coat texture. Next appointment in 6 weeks for best results.", nextRecommendedWeeks: 6 },
  ];

  return { clients, appointments };
}

function daysAgo(now: Date, days: number): string {
  const d = new Date(now);
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

// ====== INTELLIGENCE ENGINE ======
interface BreedProfitability {
  breed: string;
  totalRevenue: number;
  totalCost: number;
  totalMinutes: number;
  appointmentCount: number;
  avgRevenuePerHour: number;
  avgProfit: number;
  avgMinutes: number;
  classification: "star" | "cash_cow" | "question" | "dog";
}

interface RebookingGap {
  client: Client;
  lastAppointment: Appointment;
  daysSinceLast: number;
  recommendedDays: number;
  daysOverdue: number;
  estimatedRevenueLost: number;
  urgency: "on_track" | "due_soon" | "overdue" | "severely_overdue";
}

interface ClientHealth {
  client: Client;
  totalVisits: number;
  totalRevenue: number;
  avgCondition: number;
  conditionTrend: "improving" | "stable" | "declining";
  rebookingConsistency: number;
  lifetimeValue: number;
  riskLevel: "low" | "medium" | "high";
  mattingRate: number;
}

function analyzeBreedProfitability(clients: Client[], appointments: Appointment[]): BreedProfitability[] {
  const byBreed: Record<string, { revenue: number; cost: number; minutes: number; count: number }> = {};

  for (const apt of appointments) {
    const client = clients.find(c => c.id === apt.clientId);
    if (!client) continue;
    const breed = client.breed;
    if (!byBreed[breed]) byBreed[breed] = { revenue: 0, cost: 0, minutes: 0, count: 0 };
    byBreed[breed].revenue += apt.revenue;
    byBreed[breed].cost += apt.productCost;
    byBreed[breed].minutes += apt.groomTimeMinutes;
    byBreed[breed].count += 1;
  }

  const results: BreedProfitability[] = [];
  for (const [breed, data] of Object.entries(byBreed)) {
    const avgRevenuePerHour = data.count > 0 ? (data.revenue / (data.minutes / 60)) : 0;
    const avgProfit = data.count > 0 ? ((data.revenue - data.cost) / data.count) : 0;
    results.push({
      breed,
      totalRevenue: data.revenue,
      totalCost: data.cost,
      totalMinutes: data.minutes,
      appointmentCount: data.count,
      avgRevenuePerHour: Math.round(avgRevenuePerHour * 100) / 100,
      avgProfit: Math.round(avgProfit * 100) / 100,
      avgMinutes: Math.round(data.minutes / data.count),
      classification: "star",
    });
  }

  // Classify using BCG-style matrix
  const avgRevPerHr = results.reduce((s, r) => s + r.avgRevenuePerHour, 0) / (results.length || 1);
  const avgVolume = results.reduce((s, r) => s + r.appointmentCount, 0) / (results.length || 1);

  for (const r of results) {
    const highRevenue = r.avgRevenuePerHour >= avgRevPerHr;
    const highVolume = r.appointmentCount >= avgVolume;
    if (highRevenue && highVolume) r.classification = "star";
    else if (highRevenue && !highVolume) r.classification = "question";
    else if (!highRevenue && highVolume) r.classification = "cash_cow";
    else r.classification = "dog";
  }

  return results.sort((a, b) => b.avgRevenuePerHour - a.avgRevenuePerHour);
}

function analyzeRebookingGaps(clients: Client[], appointments: Appointment[]): RebookingGap[] {
  const now = new Date();
  const gaps: RebookingGap[] = [];

  for (const client of clients) {
    const clientApts = appointments
      .filter(a => a.clientId === client.id)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    if (clientApts.length === 0) continue;

    const lastApt = clientApts[0];
    const daysSince = Math.floor((now.getTime() - new Date(lastApt.date).getTime()) / (1000 * 60 * 60 * 24));
    const recommendedDays = lastApt.nextRecommendedWeeks * 7;
    const daysOverdue = Math.max(0, daysSince - recommendedDays);

    // Estimate lost revenue from overdue visits
    const avgRevenue = clientApts.reduce((s, a) => s + a.revenue, 0) / clientApts.length;
    const missedVisits = Math.floor(daysOverdue / recommendedDays);
    const estimatedRevenueLost = missedVisits * avgRevenue;

    let urgency: RebookingGap["urgency"] = "on_track";
    if (daysOverdue > recommendedDays) urgency = "severely_overdue";
    else if (daysOverdue > 14) urgency = "overdue";
    else if (daysSince >= recommendedDays - 7) urgency = "due_soon";

    gaps.push({ client, lastAppointment: lastApt, daysSinceLast: daysSince, recommendedDays, daysOverdue, estimatedRevenueLost, urgency });
  }

  return gaps.sort((a, b) => b.daysOverdue - a.daysOverdue);
}

function analyzeClientHealth(clients: Client[], appointments: Appointment[]): ClientHealth[] {
  const results: ClientHealth[] = [];
  const conditionValues = { excellent: 5, good: 4, fair: 3, matted: 2, severely_matted: 1 };

  for (const client of clients) {
    const clientApts = appointments
      .filter(a => a.clientId === client.id)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    if (clientApts.length === 0) continue;

    const totalRevenue = clientApts.reduce((s, a) => s + a.revenue, 0);
    const conditions = clientApts.map(a => conditionValues[a.coatCondition]);
    const avgCondition = conditions.reduce((s, c) => s + c, 0) / conditions.length;

    // Trend: compare first half vs second half
    let conditionTrend: ClientHealth["conditionTrend"] = "stable";
    if (conditions.length >= 2) {
      const mid = Math.floor(conditions.length / 2);
      const firstHalf = conditions.slice(0, mid).reduce((s, c) => s + c, 0) / mid;
      const secondHalf = conditions.slice(mid).reduce((s, c) => s + c, 0) / (conditions.length - mid);
      if (secondHalf > firstHalf + 0.3) conditionTrend = "improving";
      else if (secondHalf < firstHalf - 0.3) conditionTrend = "declining";
    }

    // Rebooking consistency: how close to recommended intervals
    let rebookingConsistency = 100;
    if (clientApts.length >= 2) {
      const intervals: number[] = [];
      for (let i = 1; i < clientApts.length; i++) {
        const gap = Math.floor((new Date(clientApts[i].date).getTime() - new Date(clientApts[i - 1].date).getTime()) / (1000 * 60 * 60 * 24));
        const recommended = clientApts[i - 1].nextRecommendedWeeks * 7;
        intervals.push(Math.min(100, Math.max(0, 100 - Math.abs(gap - recommended) * 2)));
      }
      rebookingConsistency = Math.round(intervals.reduce((s, i) => s + i, 0) / intervals.length);
    }

    // Matting rate
    const mattedCount = clientApts.filter(a => a.coatCondition === "matted" || a.coatCondition === "severely_matted").length;
    const mattingRate = Math.round((mattedCount / clientApts.length) * 100);

    // Risk level
    let riskLevel: ClientHealth["riskLevel"] = "low";
    if (rebookingConsistency < 50 || conditionTrend === "declining") riskLevel = "high";
    else if (rebookingConsistency < 70 || mattingRate > 30) riskLevel = "medium";

    // Lifetime value estimate (annualized)
    const firstVisit = new Date(clientApts[0].date);
    const lastVisit = new Date(clientApts[clientApts.length - 1].date);
    const monthsActive = Math.max(1, (lastVisit.getTime() - firstVisit.getTime()) / (1000 * 60 * 60 * 24 * 30));
    const lifetimeValue = Math.round((totalRevenue / monthsActive) * 12);

    results.push({
      client,
      totalVisits: clientApts.length,
      totalRevenue,
      avgCondition: Math.round(avgCondition * 10) / 10,
      conditionTrend,
      rebookingConsistency,
      lifetimeValue,
      riskLevel,
      mattingRate,
    });
  }

  return results.sort((a, b) => b.lifetimeValue - a.lifetimeValue);
}

interface CapacityInsight {
  totalAppointments: number;
  totalMinutes: number;
  totalRevenue: number;
  totalProfit: number;
  avgRevenuePerHour: number;
  avgDailyCapacity: number;
  peakDay: string;
  slowestDay: string;
  utilizationRate: number;
  potentialMonthlyRevenue: number;
  revenueGap: number;
}

function analyzeCapacity(appointments: Appointment[]): CapacityInsight {
  const totalMinutes = appointments.reduce((s, a) => s + a.groomTimeMinutes, 0);
  const totalRevenue = appointments.reduce((s, a) => s + a.revenue, 0);
  const totalCost = appointments.reduce((s, a) => s + a.productCost, 0);
  const totalProfit = totalRevenue - totalCost;
  const avgRevenuePerHour = totalMinutes > 0 ? totalRevenue / (totalMinutes / 60) : 0;

  // Group by day of week
  const byDay: Record<string, number> = {};
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  for (const apt of appointments) {
    const day = days[new Date(apt.date).getDay()];
    byDay[day] = (byDay[day] || 0) + 1;
  }

  const dayEntries = Object.entries(byDay).sort((a, b) => b[1] - a[1]);
  const peakDay = dayEntries[0]?.[0] || "N/A";
  const slowestDay = dayEntries[dayEntries.length - 1]?.[0] || "N/A";

  // Assume 8-hour workday, 5 days/week, 4 weeks
  const maxMonthlyMinutes = 8 * 60 * 5 * 4; // 9600 minutes
  const utilizationRate = Math.min(100, Math.round((totalMinutes / maxMonthlyMinutes) * 100));
  const potentialMonthlyRevenue = Math.round(avgRevenuePerHour * 8 * 5 * 4);
  const monthlyRevenue = totalRevenue; // approximation from sample data
  const revenueGap = Math.max(0, potentialMonthlyRevenue - monthlyRevenue);

  return {
    totalAppointments: appointments.length,
    totalMinutes,
    totalRevenue,
    totalProfit,
    avgRevenuePerHour: Math.round(avgRevenuePerHour * 100) / 100,
    avgDailyCapacity: Math.round(totalMinutes / 20 / 60 * 10) / 10,
    peakDay,
    slowestDay,
    utilizationRate,
    potentialMonthlyRevenue,
    revenueGap,
  };
}

// ====== STORAGE ======
function loadData<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(`groomiq_${key}`);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveData<T>(key: string, data: T): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(`groomiq_${key}`, JSON.stringify(data));
}

// ====== COMPONENTS ======

function LandingPage({ onEnter }: { onEnter: () => void }) {
  return (
    <div style={{ background: "var(--bg)" }}>
      {/* Hero */}
      <header className="no-print" style={{ maxWidth: 1100, margin: "0 auto", padding: "60px 24px 40px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 48 }}>
          <span style={{ fontSize: 36 }}>🐾</span>
          <span style={{ fontSize: 24, fontWeight: 700, color: "var(--accent)" }}>GroomIQ</span>
        </div>

        <h1 style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.1, marginBottom: 20, maxWidth: 700 }}>
          Know which breeds <span style={{ color: "var(--accent)" }}>make you money.</span>
        </h1>
        <p style={{ fontSize: 20, color: "var(--text-muted)", maxWidth: 600, lineHeight: 1.6, marginBottom: 32 }}>
          Breed profitability intelligence. Rebooking gap alerts. Client aftercare reports.
          <strong> $15/mo</strong> — not $95+ for Gingr.
        </p>
        <button onClick={onEnter} style={{ background: "var(--accent)", color: "white", border: "none", padding: "16px 40px", borderRadius: 8, fontSize: 18, fontWeight: 600, cursor: "pointer" }}>
          Try Free Dashboard →
        </button>
        <p style={{ fontSize: 14, color: "var(--text-muted)", marginTop: 12 }}>No credit card. Sample data loaded instantly.</p>
      </header>

      {/* Problem */}
      <section style={{ background: "var(--surface)", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)", padding: "60px 24px" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <h2 style={{ fontSize: 32, fontWeight: 700, marginBottom: 32 }}>The silent revenue killers in your salon</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 24 }}>
            {[
              { icon: "💸", title: "$4,000+/year lost to overdue rebookings", desc: "Clients stretch their appointments from 6 weeks to 12. That's half your potential visits — and the coat is worse, so you spend MORE time for the same price." },
              { icon: "⏱️", title: "Goldendoodles take 2.5hrs but you charge like it's 1", desc: "A Doodle groom takes 150 minutes. A Lab takes 45. If you charge similar rates, you're losing $30+/hour on every Doodle." },
              { icon: "📋", title: "No aftercare = repeat matting = angry owners", desc: "Owners forget to brush. Dog comes back matted. You spend an extra 30 minutes dematting. Nobody wins." },
            ].map((item, i) => (
              <div key={i} style={{ padding: 24, borderRadius: 12, border: "1px solid var(--border)", background: "var(--bg)" }}>
                <div style={{ fontSize: 32, marginBottom: 12 }}>{item.icon}</div>
                <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>{item.title}</h3>
                <p style={{ color: "var(--text-muted)", fontSize: 14, lineHeight: 1.6 }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Intelligence Layers */}
      <section style={{ maxWidth: 1100, margin: "0 auto", padding: "60px 24px" }}>
        <h2 style={{ fontSize: 32, fontWeight: 700, marginBottom: 32 }}>6 intelligence layers working for you</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20 }}>
          {[
            { num: "1", title: "Breed Profitability Matrix", desc: "Stars, Cash Cows, Question Marks, and Dogs — know exactly which breeds earn you the most per hour." },
            { num: "2", title: "Rebooking Gap Radar", desc: "See every overdue client with dollar-denominated revenue loss. One overdue Doodle = $120 lost." },
            { num: "3", title: "Client Health Scores", desc: "A-F grades based on rebooking consistency, coat condition trends, and matting rate." },
            { num: "4", title: "Coat Condition Tracking", desc: "Track improvement or decline across visits. Spot the clients who aren't brushing." },
            { num: "5", title: "Capacity Intelligence", desc: "Revenue per hour, utilization rate, and the gap between current and potential monthly income." },
            { num: "6", title: "Aftercare Report Generator", desc: "Print-ready aftercare cards with breed-specific home care instructions to hand to clients." },
          ].map((item) => (
            <div key={item.num} style={{ display: "flex", gap: 16, padding: 20, borderRadius: 12, border: "1px solid var(--border)", background: "var(--surface)" }}>
              <div style={{ width: 40, height: 40, borderRadius: "50%", background: "var(--accent)", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, flexShrink: 0 }}>{item.num}</div>
              <div>
                <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 4 }}>{item.title}</h3>
                <p style={{ color: "var(--text-muted)", fontSize: 14, lineHeight: 1.5 }}>{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section style={{ background: "var(--surface)", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)", padding: "60px 24px" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <h2 style={{ fontSize: 32, fontWeight: 700, marginBottom: 12, textAlign: "center" }}>Simple pricing for solo groomers & salons</h2>
          <p style={{ textAlign: "center", color: "var(--text-muted)", marginBottom: 40 }}>One overdue rebooking recovered pays for months of GroomIQ.</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 24, maxWidth: 900, margin: "0 auto" }}>
            {[
              { tier: "Free", price: "$0", period: "/forever", features: ["5 clients", "Breed profitability matrix", "Rebooking radar", "1 aftercare report/day"], cta: "Start Free" },
              { tier: "Pro", price: "$15", period: "/month", features: ["Unlimited clients", "All 6 intelligence layers", "Unlimited aftercare reports", "Client health scores", "Capacity analytics", "Print-ready reports"], cta: "Start Pro Trial", highlight: true },
              { tier: "Salon", price: "$35", period: "/month", features: ["Everything in Pro", "Multiple groomers", "Staff productivity tracking", "Custom branding on reports", "CSV export", "Priority support"], cta: "Start Salon Trial" },
            ].map((plan) => (
              <div key={plan.tier} style={{
                padding: 32, borderRadius: 16, border: plan.highlight ? "2px solid var(--accent)" : "1px solid var(--border)",
                background: plan.highlight ? "#fffaf0" : "var(--surface)",
                position: "relative",
              }}>
                {plan.highlight && <div style={{ position: "absolute", top: -12, left: "50%", transform: "translateX(-50%)", background: "var(--accent)", color: "white", padding: "4px 16px", borderRadius: 20, fontSize: 12, fontWeight: 600 }}>MOST POPULAR</div>}
                <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>{plan.tier}</h3>
                <div style={{ marginBottom: 20 }}>
                  <span style={{ fontSize: 36, fontWeight: 800 }}>{plan.price}</span>
                  <span style={{ color: "var(--text-muted)" }}>{plan.period}</span>
                </div>
                <ul style={{ listStyle: "none", padding: 0, marginBottom: 24 }}>
                  {plan.features.map((f, i) => (
                    <li key={i} style={{ padding: "6px 0", fontSize: 14, display: "flex", gap: 8, alignItems: "center" }}>
                      <span style={{ color: "var(--success)" }}>✓</span> {f}
                    </li>
                  ))}
                </ul>
                <button onClick={onEnter} style={{
                  width: "100%", padding: "12px 0", borderRadius: 8, border: plan.highlight ? "none" : "1px solid var(--border)",
                  background: plan.highlight ? "var(--accent)" : "transparent", color: plan.highlight ? "white" : "var(--text)",
                  fontWeight: 600, cursor: "pointer",
                }}>
                  {plan.cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Competitor Comparison */}
      <section style={{ maxWidth: 1100, margin: "0 auto", padding: "60px 24px" }}>
        <h2 style={{ fontSize: 28, fontWeight: 700, marginBottom: 24, textAlign: "center" }}>Why groomers switch to GroomIQ</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead>
              <tr style={{ borderBottom: "2px solid var(--border)" }}>
                <th style={{ padding: 12, textAlign: "left" }}>Feature</th>
                <th style={{ padding: 12, textAlign: "center", color: "var(--accent)", fontWeight: 700 }}>GroomIQ $15/mo</th>
                <th style={{ padding: 12, textAlign: "center" }}>Gingr $95+/mo</th>
                <th style={{ padding: 12, textAlign: "center" }}>PetExec $80+/mo</th>
                <th style={{ padding: 12, textAlign: "center" }}>Spreadsheets</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["Breed profitability analysis", "✅", "❌", "❌", "😰 Manual"],
                ["Rebooking gap alerts", "✅", "❌", "❌", "❌"],
                ["Client health scoring", "✅", "❌", "❌", "❌"],
                ["Aftercare report generator", "✅", "❌", "❌", "❌"],
                ["Coat condition tracking", "✅", "❌", "❌", "😰 Manual"],
                ["Revenue per hour by breed", "✅", "❌", "❌", "😰 Manual"],
                ["Capacity optimization", "✅", "Basic", "Basic", "❌"],
                ["Price for solo groomer", "$15/mo", "$95+/mo", "$80+/mo", "Free but painful"],
              ].map((row, i) => (
                <tr key={i} style={{ borderBottom: "1px solid var(--border)" }}>
                  {row.map((cell, j) => (
                    <td key={j} style={{ padding: 12, textAlign: j === 0 ? "left" : "center", fontWeight: j === 0 ? 500 : 400 }}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* CTA */}
      <section style={{ textAlign: "center", padding: "60px 24px 80px", background: "var(--surface)", borderTop: "1px solid var(--border)" }}>
        <h2 style={{ fontSize: 32, fontWeight: 700, marginBottom: 16 }}>Stop leaving money on the table</h2>
        <p style={{ color: "var(--text-muted)", marginBottom: 32, fontSize: 18 }}>Join groomers who know exactly which breeds earn them $80/hr and which earn $25.</p>
        <button onClick={onEnter} style={{ background: "var(--accent)", color: "white", border: "none", padding: "16px 48px", borderRadius: 8, fontSize: 18, fontWeight: 600, cursor: "pointer" }}>
          Try GroomIQ Free →
        </button>
      </section>

      <footer style={{ textAlign: "center", padding: "24px", color: "var(--text-muted)", fontSize: 13 }}>
        © 2026 GroomIQ. Built for groomers who take their business seriously. 🐾
      </footer>
    </div>
  );
}

// ====== AFTERCARE REPORT ======
function AftercareReport({ client, appointment, breedProfile }: { client: Client; appointment: Appointment; breedProfile?: BreedProfile }) {
  const condition = COAT_CONDITIONS.find(c => c.value === appointment.coatCondition);

  return (
    <div className="print-page" style={{
      maxWidth: 700, margin: "0 auto", padding: 40,
      fontFamily: "Georgia, serif", background: "white", border: "1px solid var(--border)", borderRadius: 12,
    }}>
      <div style={{ textAlign: "center", borderBottom: "2px solid var(--accent)", paddingBottom: 20, marginBottom: 24 }}>
        <div style={{ fontSize: 28, fontWeight: 700, color: "var(--accent)" }}>🐾 GroomIQ</div>
        <h2 style={{ fontSize: 22, fontWeight: 700, margin: "8px 0 4px" }}>Aftercare Report for {client.petName}</h2>
        <p style={{ color: "var(--text-muted)", fontSize: 14 }}>{new Date(appointment.date).toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24, fontSize: 14 }}>
        <div><strong>Owner:</strong> {client.name}</div>
        <div><strong>Pet:</strong> {client.petName}</div>
        <div><strong>Breed:</strong> {client.breed}</div>
        <div>
          <strong>Coat Condition:</strong>{" "}
          <span style={{ color: condition?.color, fontWeight: 600 }}>
            {condition?.value.replace("_", " ").replace(/^\w/, c => c.toUpperCase())}
          </span>
        </div>
      </div>

      <div style={{ marginBottom: 24 }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 8, color: "var(--accent)" }}>Services Performed</h3>
        <ul style={{ paddingLeft: 20, fontSize: 14, lineHeight: 1.8 }}>
          {appointment.services.map((s, i) => <li key={i}>{s}</li>)}
        </ul>
      </div>

      {appointment.aftercareNotes && (
        <div style={{ marginBottom: 24, padding: 16, background: "#fffaf0", borderRadius: 8, border: "1px solid #f0dcc0" }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 8, color: "var(--accent)" }}>🏠 Home Care Instructions</h3>
          <p style={{ fontSize: 14, lineHeight: 1.7 }}>{appointment.aftercareNotes}</p>
        </div>
      )}

      {breedProfile && (
        <div style={{ marginBottom: 24, padding: 16, background: "#f0f7f0", borderRadius: 8, border: "1px solid #c0e0c0" }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 8, color: "var(--success)" }}>🐕 {client.breed} Care Tips</h3>
          <ul style={{ paddingLeft: 20, fontSize: 14, lineHeight: 1.8 }}>
            <li><strong>Coat type:</strong> {breedProfile.category.replace("_", " ")}</li>
            <li><strong>Matting risk:</strong> {breedProfile.mattingRisk}</li>
            {breedProfile.mattingRisk !== "low" && <li><strong>Brushing:</strong> {breedProfile.mattingRisk === "high" ? "Daily brushing essential — use a slicker brush and steel comb" : "Brush 2-3 times per week to prevent tangles"}</li>}
            <li><strong>Recommended grooming interval:</strong> Every {breedProfile.recommendedWeeks} weeks</li>
          </ul>
        </div>
      )}

      <div style={{ textAlign: "center", padding: "16px 0", borderTop: "2px solid var(--accent)", marginTop: 24 }}>
        <p style={{ fontSize: 16, fontWeight: 700, color: "var(--accent)" }}>
          📅 Next Appointment Recommended: {(() => {
            const next = new Date(appointment.date);
            next.setDate(next.getDate() + appointment.nextRecommendedWeeks * 7);
            return next.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
          })()}
        </p>
        <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>
          ({appointment.nextRecommendedWeeks} weeks from this visit)
        </p>
      </div>

      {appointment.notes && (
        <div style={{ marginTop: 16, padding: 12, background: "#f8f8f8", borderRadius: 8, fontSize: 13, color: "var(--text-muted)" }}>
          <strong>Groomer Notes:</strong> {appointment.notes}
        </div>
      )}
    </div>
  );
}

// ====== DASHBOARD ======
function Dashboard({ onLogout }: { onLogout: () => void }) {
  const [tab, setTab] = useState<"overview" | "breeds" | "rebooking" | "clients" | "health" | "aftercare" | "add_client" | "add_appointment">("overview");
  const [clients, setClients] = useState<Client[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selectedClient, setSelectedClient] = useState<string>("");
  const [selectedAppointment, setSelectedAppointment] = useState<string>("");

  // Form states
  const [newClient, setNewClient] = useState<Partial<Client>>({ breed: BREED_PROFILES[0].name });
  const [newAppt, setNewAppt] = useState<Partial<Appointment>>({
    services: [], coatCondition: "good", nextRecommendedWeeks: 6,
    groomTimeMinutes: 60, revenue: 0, productCost: 0,
  });
  const [newApptServices, setNewApptServices] = useState<Set<string>>(new Set());

  // Load data
  useEffect(() => {
    const saved = loadData<{ clients: Client[]; appointments: Appointment[] } | null>("data", null);
    if (saved) {
      setClients(saved.clients);
      setAppointments(saved.appointments);
    } else {
      const sample = generateSampleData();
      setClients(sample.clients);
      setAppointments(sample.appointments);
      saveData("data", sample);
    }
  }, []);

  // Save on change
  useEffect(() => {
    if (clients.length > 0) saveData("data", { clients, appointments });
  }, [clients, appointments]);

  // Analysis
  const breedProfitability = useMemo(() => analyzeBreedProfitability(clients, appointments), [clients, appointments]);
  const rebookingGaps = useMemo(() => analyzeRebookingGaps(clients, appointments), [clients, appointments]);
  const clientHealthData = useMemo(() => analyzeClientHealth(clients, appointments), [clients, appointments]);
  const capacityInsight = useMemo(() => analyzeCapacity(appointments), [appointments]);

  // Summary stats
  const overdueCount = rebookingGaps.filter(g => g.urgency === "overdue" || g.urgency === "severely_overdue").length;
  const totalLostRevenue = rebookingGaps.reduce((s, g) => s + g.estimatedRevenueLost, 0);
  const highRiskClients = clientHealthData.filter(c => c.riskLevel === "high").length;

  const addClient = useCallback(() => {
    if (!newClient.name || !newClient.petName) return;
    const client: Client = {
      id: `c_${Date.now()}`,
      name: newClient.name,
      petName: newClient.petName || "",
      breed: newClient.breed || "Other / Mixed",
      phone: newClient.phone || "",
      email: newClient.email || "",
      notes: newClient.notes || "",
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setClients(prev => [...prev, client]);
    setNewClient({ breed: BREED_PROFILES[0].name });
    setTab("clients");
  }, [newClient]);

  const addAppointment = useCallback(() => {
    if (!newAppt.clientId) return;
    const apt: Appointment = {
      id: `a_${Date.now()}`,
      clientId: newAppt.clientId,
      date: newAppt.date || new Date().toISOString().slice(0, 10),
      services: Array.from(newApptServices),
      groomTimeMinutes: newAppt.groomTimeMinutes || 60,
      revenue: newAppt.revenue || 0,
      productCost: newAppt.productCost || 0,
      coatCondition: (newAppt.coatCondition as Appointment["coatCondition"]) || "good",
      notes: newAppt.notes || "",
      aftercareNotes: newAppt.aftercareNotes || "",
      nextRecommendedWeeks: newAppt.nextRecommendedWeeks || 6,
    };
    setAppointments(prev => [...prev, apt]);
    setNewAppt({ services: [], coatCondition: "good", nextRecommendedWeeks: 6, groomTimeMinutes: 60, revenue: 0, productCost: 0 });
    setNewApptServices(new Set());
    setTab("overview");
  }, [newAppt, newApptServices]);

  const classificationColors: Record<string, string> = {
    star: "var(--success)", cash_cow: "var(--info)", question: "var(--warning)", dog: "var(--danger)"
  };
  const classificationLabels: Record<string, string> = {
    star: "⭐ Star", cash_cow: "🐄 Cash Cow", question: "❓ Question Mark", dog: "🐕 Dog"
  };
  const urgencyColors: Record<string, string> = {
    on_track: "var(--success)", due_soon: "var(--warning)", overdue: "var(--danger)", severely_overdue: "#8b0000"
  };

  const tabs = [
    { key: "overview", label: "📊 Overview" },
    { key: "breeds", label: "🐾 Breeds" },
    { key: "rebooking", label: "📅 Rebooking" },
    { key: "health", label: "❤️ Health" },
    { key: "clients", label: "👤 Clients" },
    { key: "aftercare", label: "📄 Aftercare" },
  ];

  // Aftercare report state
  const selectedClientObj = clients.find(c => c.id === selectedClient);
  const clientAppointments = appointments.filter(a => a.clientId === selectedClient).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const selectedAptObj = appointments.find(a => a.id === selectedAppointment);
  const selectedBreedProfile = selectedClientObj ? BREED_PROFILES.find(b => b.name === selectedClientObj.breed) : undefined;

  return (
    <div className="no-print" style={{ maxWidth: 1200, margin: "0 auto", padding: "24px" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 28 }}>🐾</span>
          <span style={{ fontSize: 22, fontWeight: 700, color: "var(--accent)" }}>GroomIQ</span>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={() => setTab("add_client")} style={{ background: "var(--accent)", color: "white", border: "none", padding: "8px 16px", borderRadius: 6, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>+ Add Client</button>
          <button onClick={() => setTab("add_appointment")} style={{ background: "var(--success)", color: "white", border: "none", padding: "8px 16px", borderRadius: 6, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>+ Log Groom</button>
          <button onClick={onLogout} style={{ background: "transparent", border: "1px solid var(--border)", padding: "8px 16px", borderRadius: 6, fontSize: 13, cursor: "pointer" }}>← Back</button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 4, marginBottom: 24, overflowX: "auto", borderBottom: "2px solid var(--border)", paddingBottom: 2 }}>
        {tabs.map(t => (
          <button key={t.key} onClick={() => setTab(t.key as typeof tab)} style={{
            padding: "10px 16px", border: "none", borderBottom: tab === t.key ? "3px solid var(--accent)" : "3px solid transparent",
            background: "transparent", fontWeight: tab === t.key ? 700 : 400, color: tab === t.key ? "var(--accent)" : "var(--text-muted)",
            cursor: "pointer", fontSize: 14, whiteSpace: "nowrap",
          }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {tab === "overview" && (
        <div>
          {/* Alert Banner */}
          {(overdueCount > 0 || totalLostRevenue > 0) && (
            <div style={{ padding: 16, background: "#fff0f0", border: "1px solid #ffcccc", borderRadius: 8, marginBottom: 24, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
              <div>
                <strong style={{ color: "var(--danger)" }}>⚠️ {overdueCount} client{overdueCount !== 1 ? "s" : ""} overdue for rebooking</strong>
                <p style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 4 }}>Estimated revenue lost: <strong style={{ color: "var(--danger)" }}>${totalLostRevenue.toLocaleString()}</strong></p>
              </div>
              <button onClick={() => setTab("rebooking")} style={{ background: "var(--danger)", color: "white", border: "none", padding: "8px 20px", borderRadius: 6, cursor: "pointer", fontWeight: 600, fontSize: 13 }}>View Rebooking Gaps →</button>
            </div>
          )}

          {/* Stats */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 32 }}>
            {[
              { label: "Active Clients", value: clients.length, icon: "👤" },
              { label: "Total Appointments", value: appointments.length, icon: "📋" },
              { label: "Avg Revenue/Hour", value: `$${capacityInsight.avgRevenuePerHour}`, icon: "💰" },
              { label: "Overdue Rebookings", value: overdueCount, icon: "⚠️", color: overdueCount > 0 ? "var(--danger)" : "var(--success)" },
              { label: "High-Risk Clients", value: highRiskClients, icon: "🔴", color: highRiskClients > 0 ? "var(--danger)" : "var(--success)" },
              { label: "Revenue Gap/Month", value: `$${capacityInsight.revenueGap.toLocaleString()}`, icon: "📈", color: "var(--warning)" },
            ].map((stat, i) => (
              <div key={i} style={{ padding: 20, background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10 }}>
                <div style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 4 }}>{stat.icon} {stat.label}</div>
                <div style={{ fontSize: 28, fontWeight: 700, color: stat.color || "var(--text)" }}>{stat.value}</div>
              </div>
            ))}
          </div>

          {/* Top Breeds Quick View */}
          <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 12 }}>🏆 Top Breeds by Revenue/Hour</h3>
          <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, overflow: "hidden", marginBottom: 24 }}>
            {breedProfitability.slice(0, 5).map((bp, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", borderBottom: i < 4 ? "1px solid var(--border)" : "none" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ color: classificationColors[bp.classification], fontWeight: 600, fontSize: 13 }}>
                    {classificationLabels[bp.classification]}
                  </span>
                  <span style={{ fontWeight: 500 }}>{bp.breed}</span>
                  <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{bp.appointmentCount} grooms</span>
                </div>
                <div style={{ fontWeight: 700, color: "var(--success)" }}>${bp.avgRevenuePerHour}/hr</div>
              </div>
            ))}
          </div>

          {/* Capacity */}
          <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 12 }}>📊 Capacity Intelligence</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16 }}>
            {[
              { label: "Utilization Rate", value: `${capacityInsight.utilizationRate}%` },
              { label: "Total Revenue (Period)", value: `$${capacityInsight.totalRevenue.toLocaleString()}` },
              { label: "Total Profit", value: `$${capacityInsight.totalProfit.toLocaleString()}` },
              { label: "Potential Monthly Revenue", value: `$${capacityInsight.potentialMonthlyRevenue.toLocaleString()}` },
            ].map((stat, i) => (
              <div key={i} style={{ padding: 16, background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 8 }}>
                <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{stat.label}</div>
                <div style={{ fontSize: 22, fontWeight: 700, marginTop: 4 }}>{stat.value}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* BREED PROFITABILITY */}
      {tab === "breeds" && (
        <div>
          <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>Breed Profitability Matrix</h2>
          <p style={{ color: "var(--text-muted)", marginBottom: 24, fontSize: 14 }}>
            How your breeds compare — <span style={{ color: "var(--success)", fontWeight: 600 }}>⭐ Stars</span> (high revenue, high volume) are your best breeds.{" "}
            <span style={{ color: "var(--danger)", fontWeight: 600 }}>🐕 Dogs</span> (low revenue, low volume) need price increases or different handling.
          </p>

          {/* Matrix Grid */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 32 }}>
            {(["star", "question", "cash_cow", "dog"] as const).map(classification => {
              const breeds = breedProfitability.filter(b => b.classification === classification);
              return (
                <div key={classification} style={{ padding: 16, background: "var(--surface)", border: `2px solid ${classificationColors[classification]}20`, borderRadius: 12 }}>
                  <h3 style={{ color: classificationColors[classification], fontWeight: 700, marginBottom: 12 }}>
                    {classificationLabels[classification]}
                    <span style={{ fontSize: 12, fontWeight: 400, marginLeft: 8 }}>
                      {classification === "star" ? "High $/hr, High volume" :
                       classification === "question" ? "High $/hr, Low volume — promote more" :
                       classification === "cash_cow" ? "Low $/hr, High volume — raise prices" :
                       "Low $/hr, Low volume — reprice or deprioritize"}
                    </span>
                  </h3>
                  {breeds.length === 0 ? (
                    <p style={{ color: "var(--text-muted)", fontSize: 13 }}>No breeds in this category</p>
                  ) : (
                    breeds.map((bp, i) => (
                      <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: i < breeds.length - 1 ? "1px solid var(--border)" : "none", fontSize: 14 }}>
                        <span>{bp.breed} <span style={{ color: "var(--text-muted)", fontSize: 12 }}>({bp.appointmentCount}×)</span></span>
                        <span style={{ fontWeight: 600 }}>${bp.avgRevenuePerHour}/hr · avg {bp.avgMinutes}min</span>
                      </div>
                    ))
                  )}
                </div>
              );
            })}
          </div>

          {/* Detailed Table */}
          <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 12 }}>Detailed Breakdown</h3>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, background: "var(--surface)", borderRadius: 8 }}>
              <thead>
                <tr style={{ borderBottom: "2px solid var(--border)" }}>
                  <th style={{ padding: 10, textAlign: "left" }}>Breed</th>
                  <th style={{ padding: 10, textAlign: "center" }}>Class</th>
                  <th style={{ padding: 10, textAlign: "right" }}>$/Hour</th>
                  <th style={{ padding: 10, textAlign: "right" }}>Avg Profit</th>
                  <th style={{ padding: 10, textAlign: "right" }}>Avg Time</th>
                  <th style={{ padding: 10, textAlign: "right" }}>Grooms</th>
                  <th style={{ padding: 10, textAlign: "right" }}>Total Rev</th>
                </tr>
              </thead>
              <tbody>
                {breedProfitability.map((bp, i) => (
                  <tr key={i} style={{ borderBottom: "1px solid var(--border)" }}>
                    <td style={{ padding: 10, fontWeight: 500 }}>{bp.breed}</td>
                    <td style={{ padding: 10, textAlign: "center", color: classificationColors[bp.classification], fontWeight: 600, fontSize: 12 }}>{classificationLabels[bp.classification]}</td>
                    <td style={{ padding: 10, textAlign: "right", fontWeight: 700, color: "var(--success)" }}>${bp.avgRevenuePerHour}</td>
                    <td style={{ padding: 10, textAlign: "right" }}>${bp.avgProfit}</td>
                    <td style={{ padding: 10, textAlign: "right" }}>{bp.avgMinutes}min</td>
                    <td style={{ padding: 10, textAlign: "right" }}>{bp.appointmentCount}</td>
                    <td style={{ padding: 10, textAlign: "right" }}>${bp.totalRevenue}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Recommendations */}
          <div style={{ marginTop: 24, padding: 20, background: "#fffaf0", border: "1px solid #f0dcc0", borderRadius: 10 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 12, color: "var(--accent)" }}>💡 Recommendations</h3>
            <ul style={{ paddingLeft: 20, fontSize: 14, lineHeight: 2 }}>
              {breedProfitability.filter(b => b.classification === "dog").map(b => (
                <li key={b.breed}>
                  <strong>{b.breed}</strong> earns ${b.avgRevenuePerHour}/hr — consider raising prices by ${Math.round((breedProfitability[0]?.avgRevenuePerHour - b.avgRevenuePerHour) * (b.avgMinutes / 60) * 0.5)} per groom or adding an upcharge for extra time.
                </li>
              ))}
              {breedProfitability.filter(b => b.classification === "question").map(b => (
                <li key={b.breed}>
                  <strong>{b.breed}</strong> is highly profitable (${b.avgRevenuePerHour}/hr) but low volume — actively promote this breed to attract more clients.
                </li>
              ))}
              {breedProfitability.filter(b => b.classification === "cash_cow").map(b => (
                <li key={b.breed}>
                  <strong>{b.breed}</strong> is your highest volume but earning below average — consider a price increase of $10-15 per groom.
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* REBOOKING GAPS */}
      {tab === "rebooking" && (
        <div>
          <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>Rebooking Gap Radar</h2>
          <p style={{ color: "var(--text-muted)", marginBottom: 24, fontSize: 14 }}>
            Clients sorted by overdue days. Each overdue rebooking is lost revenue — and a harder groom when they finally come back.
          </p>

          {totalLostRevenue > 0 && (
            <div style={{ padding: 20, background: "#fff0f0", border: "1px solid #ffcccc", borderRadius: 10, marginBottom: 24, textAlign: "center" }}>
              <div style={{ fontSize: 14, color: "var(--text-muted)" }}>Estimated Revenue Lost to Late Rebookings</div>
              <div style={{ fontSize: 36, fontWeight: 800, color: "var(--danger)" }}>${totalLostRevenue.toLocaleString()}</div>
              <div style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 4 }}>Based on average per-client revenue × missed visits</div>
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {rebookingGaps.map((gap, i) => (
              <div key={i} style={{
                display: "flex", justifyContent: "space-between", alignItems: "center", padding: 16,
                background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10,
                borderLeft: `4px solid ${urgencyColors[gap.urgency]}`,
              }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{gap.client.petName} ({gap.client.breed})</div>
                  <div style={{ fontSize: 13, color: "var(--text-muted)" }}>
                    Owner: {gap.client.name} · Last visit: {new Date(gap.lastAppointment.date).toLocaleDateString()}
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontWeight: 700, color: urgencyColors[gap.urgency] }}>
                    {gap.urgency === "on_track" ? "✅ On Track" :
                     gap.urgency === "due_soon" ? `⏰ Due in ${gap.recommendedDays - gap.daysSinceLast} days` :
                     `🔴 ${gap.daysOverdue} days overdue`}
                  </div>
                  <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                    {gap.daysSinceLast} days ago · recommended every {gap.lastAppointment.nextRecommendedWeeks}wk
                  </div>
                  {gap.estimatedRevenueLost > 0 && (
                    <div style={{ fontSize: 12, color: "var(--danger)", fontWeight: 600 }}>~${gap.estimatedRevenueLost} lost revenue</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CLIENT HEALTH */}
      {tab === "health" && (
        <div>
          <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>Client Health Scores</h2>
          <p style={{ color: "var(--text-muted)", marginBottom: 24, fontSize: 14 }}>
            Composite score based on rebooking consistency, coat condition trends, and matting rate.
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {clientHealthData.map((ch, i) => {
              const grade = ch.avgCondition >= 4.5 ? "A" : ch.avgCondition >= 3.5 ? "B" : ch.avgCondition >= 2.5 ? "C" : ch.avgCondition >= 1.5 ? "D" : "F";
              const gradeColor = { A: "var(--success)", B: "var(--info)", C: "var(--warning)", D: "var(--danger)", F: "#8b0000" }[grade];

              return (
                <div key={i} style={{
                  display: "grid", gridTemplateColumns: "60px 1fr 1fr", gap: 16, padding: 16,
                  background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, alignItems: "center",
                }}>
                  <div style={{
                    width: 48, height: 48, borderRadius: "50%", background: `${gradeColor}15`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 24, fontWeight: 800, color: gradeColor,
                  }}>{grade}</div>
                  <div>
                    <div style={{ fontWeight: 600 }}>{ch.client.petName} ({ch.client.breed})</div>
                    <div style={{ fontSize: 13, color: "var(--text-muted)" }}>
                      Owner: {ch.client.name} · {ch.totalVisits} visits · LTV ${ch.lifetimeValue}/yr
                    </div>
                    <div style={{ fontSize: 12, display: "flex", gap: 12, marginTop: 4 }}>
                      <span>Rebooking: <strong>{ch.rebookingConsistency}%</strong></span>
                      <span>Matting Rate: <strong style={{ color: ch.mattingRate > 30 ? "var(--danger)" : "var(--text)" }}>{ch.mattingRate}%</strong></span>
                      <span>Trend: <strong style={{ color: ch.conditionTrend === "improving" ? "var(--success)" : ch.conditionTrend === "declining" ? "var(--danger)" : "var(--text)" }}>
                        {ch.conditionTrend === "improving" ? "↗️ Improving" : ch.conditionTrend === "declining" ? "↘️ Declining" : "→ Stable"}
                      </strong></span>
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <span style={{
                      padding: "4px 12px", borderRadius: 20, fontSize: 12, fontWeight: 600,
                      background: ch.riskLevel === "high" ? "#fff0f0" : ch.riskLevel === "medium" ? "#fffaf0" : "#f0fff0",
                      color: ch.riskLevel === "high" ? "var(--danger)" : ch.riskLevel === "medium" ? "var(--warning)" : "var(--success)",
                    }}>
                      {ch.riskLevel === "high" ? "🔴 High Risk" : ch.riskLevel === "medium" ? "🟡 Medium Risk" : "🟢 Low Risk"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* CLIENTS */}
      {tab === "clients" && (
        <div>
          <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 24 }}>Clients</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 16 }}>
            {clients.map(client => {
              const apts = appointments.filter(a => a.clientId === client.id);
              const totalRev = apts.reduce((s, a) => s + a.revenue, 0);
              return (
                <div key={client.id} style={{ padding: 16, background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                    <div>
                      <div style={{ fontWeight: 700 }}>{client.petName}</div>
                      <div style={{ fontSize: 13, color: "var(--text-muted)" }}>{client.breed} · Owner: {client.name}</div>
                    </div>
                    <div style={{ textAlign: "right", fontSize: 13 }}>
                      <div style={{ fontWeight: 600 }}>{apts.length} visits</div>
                      <div style={{ color: "var(--success)" }}>${totalRev} total</div>
                    </div>
                  </div>
                  {client.notes && <div style={{ fontSize: 12, color: "var(--text-muted)", padding: "8px 0", borderTop: "1px solid var(--border)" }}>{client.notes}</div>}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* AFTERCARE */}
      {tab === "aftercare" && (
        <div>
          <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>Aftercare Report Generator</h2>
          <p style={{ color: "var(--text-muted)", marginBottom: 24, fontSize: 14 }}>
            Select a client and appointment to generate a print-ready aftercare card.
          </p>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 6 }}>Select Client</label>
              <select value={selectedClient} onChange={e => { setSelectedClient(e.target.value); setSelectedAppointment(""); }}
                style={{ width: "100%", padding: 10, borderRadius: 6, border: "1px solid var(--border)", fontSize: 14 }}>
                <option value="">Choose a client...</option>
                {clients.map(c => <option key={c.id} value={c.id}>{c.petName} ({c.breed}) — {c.name}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 6 }}>Select Appointment</label>
              <select value={selectedAppointment} onChange={e => setSelectedAppointment(e.target.value)}
                style={{ width: "100%", padding: 10, borderRadius: 6, border: "1px solid var(--border)", fontSize: 14 }} disabled={!selectedClient}>
                <option value="">Choose an appointment...</option>
                {clientAppointments.map(a => (
                  <option key={a.id} value={a.id}>{new Date(a.date).toLocaleDateString()} — {a.services.join(", ")}</option>
                ))}
              </select>
            </div>
          </div>

          {selectedAptObj && selectedClientObj && (
            <>
              <div style={{ marginBottom: 16, display: "flex", gap: 8 }}>
                <button onClick={() => window.print()} style={{ background: "var(--accent)", color: "white", border: "none", padding: "10px 24px", borderRadius: 6, fontWeight: 600, cursor: "pointer" }}>
                  🖨️ Print Aftercare Card
                </button>
              </div>
              <AftercareReport client={selectedClientObj} appointment={selectedAptObj} breedProfile={selectedBreedProfile} />
            </>
          )}
        </div>
      )}

      {/* ADD CLIENT FORM */}
      {tab === "add_client" && (
        <div style={{ maxWidth: 600 }}>
          <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 24 }}>Add New Client</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {[
              { label: "Owner Name *", key: "name", placeholder: "e.g. Sarah Mitchell" },
              { label: "Pet Name *", key: "petName", placeholder: "e.g. Luna" },
              { label: "Phone", key: "phone", placeholder: "(555) 123-4567" },
              { label: "Email", key: "email", placeholder: "sarah@example.com" },
            ].map(field => (
              <div key={field.key}>
                <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 4 }}>{field.label}</label>
                <input
                  value={(newClient as Record<string, string>)[field.key] || ""}
                  onChange={e => setNewClient(prev => ({ ...prev, [field.key]: e.target.value }))}
                  placeholder={field.placeholder}
                  style={{ width: "100%", padding: 10, borderRadius: 6, border: "1px solid var(--border)", fontSize: 14 }}
                />
              </div>
            ))}
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 4 }}>Breed</label>
              <select value={newClient.breed || ""} onChange={e => setNewClient(prev => ({ ...prev, breed: e.target.value }))}
                style={{ width: "100%", padding: 10, borderRadius: 6, border: "1px solid var(--border)", fontSize: 14 }}>
                {BREED_PROFILES.map(b => <option key={b.name} value={b.name}>{b.name}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 4 }}>Notes</label>
              <textarea value={newClient.notes || ""} onChange={e => setNewClient(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="Preferences, sensitivities, coat details..."
                style={{ width: "100%", padding: 10, borderRadius: 6, border: "1px solid var(--border)", fontSize: 14, minHeight: 80 }} />
            </div>
            <button onClick={addClient} style={{ background: "var(--accent)", color: "white", border: "none", padding: "12px 24px", borderRadius: 6, fontWeight: 600, cursor: "pointer" }}>
              Add Client
            </button>
          </div>
        </div>
      )}

      {/* ADD APPOINTMENT FORM */}
      {tab === "add_appointment" && (
        <div style={{ maxWidth: 600 }}>
          <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 24 }}>Log Groom Session</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 4 }}>Client *</label>
              <select value={newAppt.clientId || ""} onChange={e => {
                const client = clients.find(c => c.id === e.target.value);
                const profile = client ? BREED_PROFILES.find(b => b.name === client.breed) : null;
                setNewAppt(prev => ({
                  ...prev, clientId: e.target.value,
                  groomTimeMinutes: profile?.avgGroomMinutes || 60,
                  nextRecommendedWeeks: profile?.recommendedWeeks || 6,
                }));
              }}
                style={{ width: "100%", padding: 10, borderRadius: 6, border: "1px solid var(--border)", fontSize: 14 }}>
                <option value="">Select client...</option>
                {clients.map(c => <option key={c.id} value={c.id}>{c.petName} ({c.breed}) — {c.name}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 4 }}>Date</label>
              <input type="date" value={newAppt.date || new Date().toISOString().slice(0, 10)}
                onChange={e => setNewAppt(prev => ({ ...prev, date: e.target.value }))}
                style={{ width: "100%", padding: 10, borderRadius: 6, border: "1px solid var(--border)", fontSize: 14 }} />
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 4 }}>Services</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {SERVICES.map(s => (
                  <button key={s} onClick={() => {
                    const next = new Set(newApptServices);
                    if (next.has(s)) next.delete(s); else next.add(s);
                    setNewApptServices(next);
                  }} style={{
                    padding: "6px 12px", borderRadius: 20, border: `1px solid ${newApptServices.has(s) ? "var(--accent)" : "var(--border)"}`,
                    background: newApptServices.has(s) ? "var(--accent)" : "transparent", color: newApptServices.has(s) ? "white" : "var(--text)",
                    fontSize: 12, cursor: "pointer",
                  }}>{s}</button>
                ))}
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 4 }}>Time (min)</label>
                <input type="number" value={newAppt.groomTimeMinutes || 60}
                  onChange={e => setNewAppt(prev => ({ ...prev, groomTimeMinutes: parseInt(e.target.value) || 0 }))}
                  style={{ width: "100%", padding: 10, borderRadius: 6, border: "1px solid var(--border)", fontSize: 14 }} />
              </div>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 4 }}>Revenue ($)</label>
                <input type="number" value={newAppt.revenue || 0}
                  onChange={e => setNewAppt(prev => ({ ...prev, revenue: parseFloat(e.target.value) || 0 }))}
                  style={{ width: "100%", padding: 10, borderRadius: 6, border: "1px solid var(--border)", fontSize: 14 }} />
              </div>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 4 }}>Product Cost ($)</label>
                <input type="number" value={newAppt.productCost || 0}
                  onChange={e => setNewAppt(prev => ({ ...prev, productCost: parseFloat(e.target.value) || 0 }))}
                  style={{ width: "100%", padding: 10, borderRadius: 6, border: "1px solid var(--border)", fontSize: 14 }} />
              </div>
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 4 }}>Coat Condition</label>
              <select value={newAppt.coatCondition || "good"} onChange={e => setNewAppt(prev => ({ ...prev, coatCondition: e.target.value as Appointment["coatCondition"] }))}
                style={{ width: "100%", padding: 10, borderRadius: 6, border: "1px solid var(--border)", fontSize: 14 }}>
                {COAT_CONDITIONS.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 4 }}>Next Recommended (weeks)</label>
              <input type="number" value={newAppt.nextRecommendedWeeks || 6}
                onChange={e => setNewAppt(prev => ({ ...prev, nextRecommendedWeeks: parseInt(e.target.value) || 6 }))}
                style={{ width: "100%", padding: 10, borderRadius: 6, border: "1px solid var(--border)", fontSize: 14 }} />
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 4 }}>Groomer Notes</label>
              <textarea value={newAppt.notes || ""} onChange={e => setNewAppt(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="Internal notes about the groom..."
                style={{ width: "100%", padding: 10, borderRadius: 6, border: "1px solid var(--border)", fontSize: 14, minHeight: 60 }} />
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 4 }}>Aftercare Notes (for client)</label>
              <textarea value={newAppt.aftercareNotes || ""} onChange={e => setNewAppt(prev => ({ ...prev, aftercareNotes: e.target.value }))}
                placeholder="Home care instructions for the owner..."
                style={{ width: "100%", padding: 10, borderRadius: 6, border: "1px solid var(--border)", fontSize: 14, minHeight: 80 }} />
            </div>
            <button onClick={addAppointment} style={{ background: "var(--success)", color: "white", border: "none", padding: "12px 24px", borderRadius: 6, fontWeight: 600, cursor: "pointer" }}>
              Log Groom Session
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ====== PRINT VIEW ======
function PrintView({ client, appointment, breedProfile }: { client: Client; appointment: Appointment; breedProfile?: BreedProfile }) {
  return (
    <div className="print-only" style={{ display: "none" }}>
      <AftercareReport client={client} appointment={appointment} breedProfile={breedProfile} />
    </div>
  );
}

// ====== MAIN APP ======
export default function Home() {
  const [view, setView] = useState<"landing" | "app">("landing");

  return view === "landing" ? (
    <LandingPage onEnter={() => setView("app")} />
  ) : (
    <Dashboard onLogout={() => setView("landing")} />
  );
}
