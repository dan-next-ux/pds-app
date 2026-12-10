import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

export default function PlaceholderPage({ title }) {
  return (
    <Box sx={{ px: 4, pb: 5 }}>
      <Typography variant="h4" component="h1" sx={{ color: 'text.heading', mb: 1 }}>
        {title}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        This screen hasn’t been built yet.
      </Typography>
    </Box>
  );
}
