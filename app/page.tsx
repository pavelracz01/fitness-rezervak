"use client";

import { useState, useEffect } from "react";
import {
  Container,
  Typography,
  Card,
  CardContent,
  CardActions,
  Button,
  Chip,
  Box,
  LinearProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  Snackbar,
  IconButton,
  useMediaQuery,
  useTheme,
  Fade,
  Slide,
  Grid,
} from "@mui/material";
import { FitnessCenter, Close, CheckCircle } from "@mui/icons-material";
import { FitnessClass, ReservationForm } from "@/types";
import dayjs from "dayjs";
import "dayjs/locale/sk";

dayjs.locale("sk");

export default function Home() {
  const [classes, setClasses] = useState<FitnessClass[]>([]);
  const [selectedClass, setSelectedClass] = useState<FitnessClass | null>(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [formData, setFormData] = useState<ReservationForm>({
    firstName: "",
    lastName: "",
    email: "",
  });
  const [errors, setErrors] = useState<Partial<ReservationForm>>({});
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      // Add timestamp to bypass cache
      const response = await fetch(`/api/classes?t=${Date.now()}`, {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache',
        }
      });
      const data = await response.json();
      setClasses(data);
    } catch (error) {
      console.error("Error fetching classes:", error);
    }
  };

  const handleOpenDialog = (fitnessClass: FitnessClass) => {
    if (fitnessClass.currentReservations >= fitnessClass.capacity) {
      return;
    }
    setSelectedClass(fitnessClass);
    setOpenDialog(true);
    setFormData({ firstName: "", lastName: "", email: "" });
    setErrors({});
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedClass(null);
    setFormData({ firstName: "", lastName: "", email: "" });
    setErrors({});
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<ReservationForm> = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = "Jméno je povinné";
    }
    if (!formData.lastName.trim()) {
      newErrors.lastName = "Příjmení je povinné";
    }
    if (!formData.email.trim()) {
      newErrors.email = "Email je povinný";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Neplatný formát e-mailu";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm() || !selectedClass) return;

    setLoading(true);
    try {
      const response = await fetch("/api/reservations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          classId: selectedClass.id,
        }),
      });

      if (response.ok) {
        const result = await response.json();
        handleCloseDialog();
        setSuccessMessage("Rezervace byla úspěšně vytvořena!");
        fetchClasses();

        setTimeout(() => {
          window.location.href = `/confirmation/${result.reservationId}`;
        }, 1500);
      } else {
        throw new Error("Rezervace selhala");
      }
    } catch (error) {
      console.error("Error creating reservation:", error);
      setErrors({ email: "Nastala chyba při vytváření rezervace" });
    } finally {
      setLoading(false);
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Beginner":
        return "success";
      case "Intermediate":
        return "warning";
      case "Advanced":
        return "error";
      default:
        return "info";
    }
  };
  
  const getDifficultyLabel = (difficulty: string) => {
    switch (difficulty) {
      case "Beginner":
        return "Začátečník";
      case "Intermediate":
        return "Středně pokročilý";
      case "Advanced":
        return "Pokročilý";
      case "All levels":
        return "Všechny úrovně";
      default:
        return difficulty;
    }
  };

  const getAvailabilityStatus = (current: number, capacity: number) => {
    const percentage = (current / capacity) * 100;
    if (percentage >= 90) return { color: "error", text: "Skoro plno" };
    if (percentage >= 70) return { color: "warning", text: "Omezená kapacita" };
    return { color: "success", text: "Volná místa" };
  };

  return (
    <>
      <Box
        sx={{
          background: "radial-gradient(ellipse at top, #1a1a2e 0%, #0f0f1e 40%, #050510 100%)",
          minHeight: "100vh",
          pt: { xs: 2, sm: 3, md: 4 },
          pb: { xs: 4, sm: 6, md: 8 },
          position: "relative",
          "&::before": {
            content: '""',
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "100%",
            background: "radial-gradient(circle at 30% 50%, rgba(76, 175, 80, 0.1) 0%, transparent 50%)",
            pointerEvents: "none",
          },
        }}
      >
        <Container maxWidth="xl">
          <Fade in timeout={800}>
            <Box sx={{ textAlign: "center", mb: { xs: 4, md: 8 }, position: "relative" }}>
              <Box
                sx={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 80,
                  height: 80,
                  borderRadius: "20px",
                  background: "linear-gradient(135deg, #4CAF50 0%, #2E7D32 100%)",
                  mb: 3,
                  boxShadow: "0 10px 40px rgba(76, 175, 80, 0.3)",
                }}
              >
                <FitnessCenter sx={{ fontSize: 40, color: "white" }} />
              </Box>
              <Typography
                variant="h1"
                component="h1"
                sx={{
                  fontSize: { xs: "2.5rem", sm: "3rem", md: "3.5rem" },
                  fontWeight: 800,
                  mb: 2,
                  background: "linear-gradient(135deg, #ffffff 0%, #a0a0a0 100%)",
                  backgroundClip: "text",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  letterSpacing: "-0.02em",
                }}
              >
                Fitness For Joy - Narozeniny [STAGE]
              </Typography>
              <Typography
                variant="h5"
                sx={{
                  color: "rgba(255, 255, 255, 0.6)",
                  fontSize: { xs: "1rem", sm: "1.25rem" },
                  fontWeight: 300,
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                }}
              >
                Rezervační systém
              </Typography>
            </Box>
          </Fade>

          <Grid container spacing={{ xs: 2, sm: 2.5, md: 3 }}>
            {classes.map((fitnessClass, index) => {
              const availableSpots = fitnessClass.capacity - fitnessClass.currentReservations;
              const isFull = availableSpots === 0;
              const status = getAvailabilityStatus(fitnessClass.currentReservations, fitnessClass.capacity);

              return (
                <Grid item xs={12} sm={6} md={6} lg={3} key={fitnessClass.id}>
                  <Slide direction="up" in timeout={300 + index * 100}>
                    <Card
                      sx={{
                        height: "100%",
                        display: "flex",
                        flexDirection: "column",
                        position: "relative",
                        opacity: isFull ? 0.6 : 1,
                        background: "linear-gradient(135deg, rgba(26, 26, 27, 0.9) 0%, rgba(15, 15, 30, 0.9) 100%)",
                        backdropFilter: "blur(10px)",
                        border: "1px solid",
                        borderColor: isFull ? "rgba(255, 82, 82, 0.2)" : "rgba(76, 175, 80, 0.2)",
                        transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
                        "&:hover": {
                          transform: isFull ? "none" : "translateY(-8px) scale(1.02)",
                          boxShadow: isFull ? "none" : "0 20px 40px rgba(0, 0, 0, 0.4), 0 0 40px rgba(76, 175, 80, 0.1)",
                          borderColor: isFull ? "rgba(255, 82, 82, 0.3)" : "rgba(76, 175, 80, 0.5)",
                          "& .MuiCardContent-root": {
                            "&::before": {
                              opacity: isFull ? 0 : 0.1,
                            },
                          },
                        },
                      }}
                    >
                      <CardContent
                        sx={{
                          flexGrow: 1,
                          position: "relative",
                          "&::before": {
                            content: '""',
                            position: "absolute",
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            background: "radial-gradient(circle at top right, rgba(76, 175, 80, 0.05) 0%, transparent 70%)",
                            opacity: 0,
                            transition: "opacity 0.3s",
                            pointerEvents: "none",
                          },
                        }}
                      >
                        <Box sx={{ mb: 3 }}>
                          <Typography
                            variant="h4"
                            sx={{
                              fontWeight: 800,
                              mb: 1.5,
                              fontSize: { xs: "1.5rem", sm: "1.75rem" },
                              background:
                                fitnessClass.name === "Bcross 1"
                                  ? "linear-gradient(135deg, #FF6B35 0%, #F7931E 100%)"
                                  : "linear-gradient(135deg, #4CAF50 0%, #66BB6A 100%)",
                              backgroundClip: "text",
                              WebkitBackgroundClip: "text",
                              WebkitTextFillColor: "transparent",
                            }}
                          >
                            {fitnessClass.name}
                          </Typography>
                          <Box sx={{ display: "flex", gap: 1, mb: 2, flexWrap: "wrap" }}>
                            <Chip
                              label={getDifficultyLabel(fitnessClass.difficulty)}
                              size="small"
                              sx={{
                                background:
                                  getDifficultyColor(fitnessClass.difficulty) === "error"
                                    ? "linear-gradient(135deg, #FF5252 0%, #FF1744 100%)"
                                    : "linear-gradient(135deg, #FFA726 0%, #FF9800 100%)",
                                color: "white",
                                fontWeight: 600,
                                border: "none",
                              }}
                            />
                            <Chip
                              label={status.text}
                              size="small"
                              variant="outlined"
                              sx={{
                                borderColor:
                                  status.color === "error"
                                    ? "rgba(255, 82, 82, 0.5)"
                                    : status.color === "warning"
                                    ? "rgba(255, 167, 38, 0.5)"
                                    : "rgba(76, 175, 80, 0.5)",
                                color: status.color === "error" ? "#FF5252" : status.color === "warning" ? "#FFA726" : "#4CAF50",
                              }}
                            />
                          </Box>
                        </Box>

                        <Typography
                          variant="body2"
                          sx={{
                            color: "rgba(255, 255, 255, 0.7)",
                            mb: 3,
                            lineHeight: 1.6,
                          }}
                        >
                          {fitnessClass.description}
                        </Typography>

                        <Box
                          sx={{
                            display: "grid",
                            gridTemplateColumns: "repeat(2, 1fr)",
                            gap: 2,
                            mb: 3,
                            p: 2,
                            borderRadius: 2,
                            background: "rgba(255, 255, 255, 0.02)",
                            border: "1px solid rgba(255, 255, 255, 0.05)",
                          }}
                        >
                          <Box>
                            <Typography variant="caption" sx={{ color: "rgba(255, 255, 255, 0.4)", display: "block", mb: 0.5 }}>
                              Tréner
                            </Typography>
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                              {fitnessClass.instructor}
                            </Typography>
                          </Box>
                          <Box>
                            <Typography variant="caption" sx={{ color: "rgba(255, 255, 255, 0.4)", display: "block", mb: 0.5 }}>
                              Čas
                            </Typography>
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                              {fitnessClass.time}
                            </Typography>
                          </Box>
                          <Box>
                            <Typography variant="caption" sx={{ color: "rgba(255, 255, 255, 0.4)", display: "block", mb: 0.5 }}>
                              Datum
                            </Typography>
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                              {dayjs(fitnessClass.date).format("DD.MM.")}
                            </Typography>
                          </Box>
                          <Box>
                            <Typography variant="caption" sx={{ color: "rgba(255, 255, 255, 0.4)", display: "block", mb: 0.5 }}>
                              Trvání
                            </Typography>
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                              {fitnessClass.duration} min
                            </Typography>
                          </Box>
                        </Box>

                        <Box sx={{ mt: "auto" }}>
                          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
                            <Typography variant="caption" sx={{ color: "rgba(255, 255, 255, 0.6)" }}>
                              Obsazenost
                            </Typography>
                            <Typography
                              variant="caption"
                              sx={{
                                fontWeight: 600,
                                color: isFull ? "#FF5252" : "#4CAF50",
                              }}
                            >
                              {fitnessClass.currentReservations}/{fitnessClass.capacity}
                            </Typography>
                          </Box>
                          <LinearProgress
                            variant="determinate"
                            value={(fitnessClass.currentReservations / fitnessClass.capacity) * 100}
                            sx={{
                              height: 6,
                              borderRadius: 3,
                              backgroundColor: "rgba(255, 255, 255, 0.05)",
                              "& .MuiLinearProgress-bar": {
                                borderRadius: 3,
                                background: isFull
                                  ? "linear-gradient(90deg, #FF5252 0%, #FF1744 100%)"
                                  : fitnessClass.name === "Bcross 1"
                                  ? "linear-gradient(90deg, #FF6B35 0%, #F7931E 100%)"
                                  : "linear-gradient(90deg, #4CAF50 0%, #66BB6A 100%)",
                              },
                            }}
                          />
                        </Box>
                      </CardContent>
                      <CardActions sx={{ p: 2, pt: 0 }}>
                        <Button
                          fullWidth
                          variant="contained"
                          size="large"
                          disabled={isFull}
                          onClick={() => handleOpenDialog(fitnessClass)}
                          sx={{
                            py: 1.5,
                            fontSize: "0.95rem",
                            fontWeight: 700,
                            letterSpacing: "0.05em",
                            textTransform: "uppercase",
                            background: isFull
                              ? "rgba(255, 255, 255, 0.05)"
                              : fitnessClass.name === "Bcross 1"
                              ? "linear-gradient(135deg, #FF6B35 0%, #F7931E 100%)"
                              : "linear-gradient(135deg, #4CAF50 0%, #2E7D32 100%)",
                            border: "1px solid",
                            borderColor: isFull ? "rgba(255, 255, 255, 0.1)" : "transparent",
                            boxShadow: isFull ? "none" : "0 4px 15px rgba(76, 175, 80, 0.3)",
                            "&:hover": {
                              background: isFull
                                ? "rgba(255, 255, 255, 0.05)"
                                : fitnessClass.name === "Bcross 1"
                                ? "linear-gradient(135deg, #F7931E 0%, #FF6B35 100%)"
                                : "linear-gradient(135deg, #2E7D32 0%, #4CAF50 100%)",
                              boxShadow: isFull ? "none" : "0 6px 20px rgba(76, 175, 80, 0.4)",
                            },
                            "&.Mui-disabled": {
                              color: "rgba(255, 255, 255, 0.3)",
                              background: "rgba(255, 255, 255, 0.05)",
                              borderColor: "rgba(255, 82, 82, 0.2)",
                            },
                          }}
                        >
                          {isFull ? "Plně obsazeno" : "Rezervovat"}
                        </Button>
                      </CardActions>
                    </Card>
                  </Slide>
                </Grid>
              );
            })}
          </Grid>
        </Container>
      </Box>

      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        maxWidth="sm"
        fullWidth
        fullScreen={isMobile}
        TransitionComponent={Slide}
        TransitionProps={{ direction: "up" } as React.ComponentProps<typeof Slide>}
      >
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
          }}
        >
          <Typography variant="h5" fontWeight={600}>
            Rezervace: {selectedClass?.name}
          </Typography>
          <IconButton onClick={handleCloseDialog} size="small">
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ mt: 3 }}>
          {selectedClass && (
            <Box sx={{ mb: 3 }}>
              <Alert severity="info" sx={{ mb: 3 }}>
                <Typography variant="body2">
                  <strong>{selectedClass.instructor}</strong> • {dayjs(selectedClass.date).format("DD. MMMM YYYY")} • {selectedClass.time} (
                  {selectedClass.duration} min)
                </Typography>
              </Alert>
            </Box>
          )}

          <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
            <TextField
              label="Jméno"
              fullWidth
              value={formData.firstName}
              onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
              error={!!errors.firstName}
              helperText={errors.firstName}
              variant="outlined"
              autoFocus
            />
            <TextField
              label="Příjmení"
              fullWidth
              value={formData.lastName}
              onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
              error={!!errors.lastName}
              helperText={errors.lastName}
              variant="outlined"
            />
            <TextField
              label="Email"
              fullWidth
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              error={!!errors.email}
              helperText={errors.email}
              variant="outlined"
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, borderTop: "1px solid rgba(255, 255, 255, 0.1)" }}>
          <Button onClick={handleCloseDialog} size="large">
            Zrušiť
          </Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            size="large"
            disabled={loading}
            startIcon={loading ? null : <CheckCircle />}
            sx={{ minWidth: 120 }}
          >
            {loading ? "Rezervuji..." : "Rezervovat"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={!!successMessage}
        autoHideDuration={6000}
        onClose={() => setSuccessMessage("")}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert onClose={() => setSuccessMessage("")} severity="success" variant="filled" sx={{ width: "100%" }}>
          {successMessage}
        </Alert>
      </Snackbar>
    </>
  );
}
