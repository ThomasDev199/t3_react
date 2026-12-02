import { Box, Skeleton } from "@mui/material";

function PageSkeleton() {
  return <Box className="dashboard-content page-skeleton" aria-label="Cargando contenido"><Skeleton variant="text" width="28%" height={22} /><Skeleton variant="text" width="42%" height={43} /><Box className="skeleton-grid"><Skeleton variant="rounded" height={170} /><Skeleton variant="rounded" height={170} /></Box><Box className="skeleton-grid"><Skeleton variant="rounded" height={240} /><Skeleton variant="rounded" height={240} /></Box></Box>;
}

export { PageSkeleton };
