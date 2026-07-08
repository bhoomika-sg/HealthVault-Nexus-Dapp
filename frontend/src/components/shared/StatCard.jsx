import { motion } from "framer-motion";
import { Card, CardCopy, CardTitle } from "../ui/card";

export function StatCard({ label, value, accent }) {
  return (
    <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
      <Card className="relative overflow-hidden">
        <div
          className="absolute inset-x-0 top-0 h-1"
          style={{ background: accent || "linear-gradient(90deg, #4ecdc4, #5b8cff)" }}
        />
        <CardCopy>{label}</CardCopy>
        <CardTitle className="mt-4 text-3xl">{value}</CardTitle>
      </Card>
    </motion.div>
  );
}

