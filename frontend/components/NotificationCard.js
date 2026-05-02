import { Card, CardContent, Typography } from "@mui/material";

export default function NotificationCard({ notif, read, onClick }) {
  return (
    <Card
      onClick={onClick}
      sx={{
        marginBottom: 2,
        backgroundColor: read ? "#f5f5f5" : "#fff3e0",
        cursor: "pointer"
      }}
    >
      <CardContent>
        <Typography variant="h6">{notif.Type}</Typography>
        <Typography>{notif.Message}</Typography>
      </CardContent>
    </Card>
  );
}