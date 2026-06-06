import React from "react";
import { Box, Skeleton } from "@mui/material";

export function CardSkeleton({ height = 160 }: { height?: number }) {
  return <Skeleton variant="rounded" height={height} sx={{ borderRadius: 3, bgcolor: "rgba(255,255,255,0.04)" }} animation="wave" />;
}
export function ChartSkeleton() {
  return (<Box sx={{ p: 2 }}><Skeleton variant="text" width="30%" sx={{ mb: 2, bgcolor: "rgba(255,255,255,0.04)" }} animation="wave" /><Skeleton variant="rounded" height={300} sx={{ borderRadius: 3, bgcolor: "rgba(255,255,255,0.04)" }} animation="wave" /></Box>);
}
export function MetricSkeleton() {
  return (<Box sx={{ display: "flex", alignItems: "center", gap: 2, p: 2 }}><Skeleton variant="circular" width={48} height={48} sx={{ bgcolor: "rgba(255,255,255,0.04)" }} animation="wave" /><Box sx={{ flex: 1 }}><Skeleton variant="text" width="60%" sx={{ bgcolor: "rgba(255,255,255,0.04)" }} animation="wave" /><Skeleton variant="text" width="40%" sx={{ bgcolor: "rgba(255,255,255,0.04)" }} animation="wave" /></Box></Box>);
}
export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (<Box sx={{ p: 2 }}>{Array.from({ length: rows }).map((_, i) => (<Box key={i} sx={{ display: "flex", gap: 2, mb: 1.5 }}><Skeleton variant="text" width="25%" sx={{ bgcolor: "rgba(255,255,255,0.04)" }} animation="wave" /><Skeleton variant="text" width="20%" sx={{ bgcolor: "rgba(255,255,255,0.04)" }} animation="wave" /><Skeleton variant="text" width="30%" sx={{ bgcolor: "rgba(255,255,255,0.04)" }} animation="wave" /></Box>))}</Box>);
}
export function PageSkeleton() {
  return (<Box sx={{ p: 3, display: "flex", flexDirection: "column", gap: 3 }}><Box sx={{ display: "flex", gap: 3 }}>{[1,2,3,4].map(k => <Box key={k} sx={{ flex: 1 }}><MetricSkeleton /></Box>)}</Box><Box sx={{ display: "flex", gap: 3 }}><Box sx={{ flex: 2 }}><ChartSkeleton /></Box><Box sx={{ flex: 1 }}><CardSkeleton height={300} /></Box></Box><TableSkeleton /></Box>);
}
