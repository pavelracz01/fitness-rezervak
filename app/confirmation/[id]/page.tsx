'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Button,
  CircularProgress,
  Fade,
  Grow,
  useTheme,
  useMediaQuery,
  Divider,
} from '@mui/material';
import {
  CheckCircleOutline,
  Email,
  Person,
  CalendarToday,
  AccessTime,
  FitnessCenter,
  Home,
  ErrorOutline,
} from '@mui/icons-material';
import { Reservation, FitnessClass } from '@/types';
import dayjs from 'dayjs';
import 'dayjs/locale/sk';
import confetti from 'canvas-confetti';

dayjs.locale('sk');

interface ConfirmationData extends Reservation {
  classInfo?: FitnessClass;
}

export default function ConfirmationPage() {
  const params = useParams();
  const router = useRouter();
  const [reservation, setReservation] = useState<ConfirmationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  useEffect(() => {
    if (params.id) {
      fetchReservation(params.id as string);
    }
  }, [params.id]);

  useEffect(() => {
    if (reservation && !error) {
      const timer = setTimeout(() => {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#4CAF50', '#66BB6A', '#81C784', '#A5D6A7'],
        });
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [reservation, error]);

  const fetchReservation = async (id: string) => {
    try {
      const response = await fetch(`/api/reservations/${id}`);
      if (response.ok) {
        const data = await response.json();
        setReservation(data);
      } else {
        setError(true);
      }
    } catch (error) {
      console.error('Error fetching reservation:', error);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #0A0A0B 0%, #1A1A1B 100%)',
        }}
      >
        <CircularProgress size={60} />
      </Box>
    );
  }

  if (error || !reservation) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #0A0A0B 0%, #1A1A1B 100%)',
        }}
      >
        <Container maxWidth="sm">
          <Card sx={{ textAlign: 'center', p: 4 }}>
            <ErrorOutline sx={{ fontSize: 64, color: 'error.main', mb: 2 }} />
            <Typography variant="h5" gutterBottom>
              Rezervácia nenájdená
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Žiaľ, nemôžeme nájsť vašu rezerváciu. Možno už vypršala alebo bola zrušená.
            </Typography>
            <Button
              variant="contained"
              startIcon={<Home />}
              onClick={() => router.push('/')}
              sx={{ mt: 2 }}
            >
              Späť na hlavnú stránku
            </Button>
          </Card>
        </Container>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0A0A0B 0%, #1A1A1B 100%)',
        pt: 4,
        pb: 8,
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <Container maxWidth="md">
        <Fade in timeout={800}>
          <Box>
            <Grow in timeout={600}>
              <Box sx={{ textAlign: 'center', mb: 4 }}>
                <CheckCircleOutline
                  sx={{
                    fontSize: 80,
                    color: 'success.main',
                    mb: 2,
                    animation: 'pulse 2s infinite',
                    '@keyframes pulse': {
                      '0%': {
                        transform: 'scale(1)',
                        opacity: 1,
                      },
                      '50%': {
                        transform: 'scale(1.1)',
                        opacity: 0.8,
                      },
                      '100%': {
                        transform: 'scale(1)',
                        opacity: 1,
                      },
                    },
                  }}
                />
                <Typography
                  variant="h3"
                  component="h1"
                  sx={{
                    fontWeight: 700,
                    mb: 2,
                    background: 'linear-gradient(135deg, #4CAF50 0%, #66BB6A 100%)',
                    backgroundClip: 'text',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  Rezervácia potvrdená!
                </Typography>
                <Typography variant="h6" color="text.secondary">
                  Vaša rezervácia bola úspešne vytvorená
                </Typography>
              </Box>
            </Grow>

            <Card
              sx={{
                maxWidth: 600,
                mx: 'auto',
                position: 'relative',
                overflow: 'visible',
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  top: -2,
                  left: -2,
                  right: -2,
                  bottom: -2,
                  background: 'linear-gradient(135deg, #4CAF50 0%, #66BB6A 100%)',
                  borderRadius: 3,
                  zIndex: -1,
                  opacity: 0.3,
                },
              }}
            >
              <CardContent sx={{ p: 4 }}>
                <Box sx={{ mb: 3 }}>
                  <Typography
                    variant="overline"
                    color="text.secondary"
                    sx={{ fontWeight: 600 }}
                  >
                    ID Rezervácie
                  </Typography>
                  <Typography variant="h5" sx={{ fontFamily: 'monospace', mt: 0.5 }}>
                    {reservation.id}
                  </Typography>
                </Box>

                <Divider sx={{ my: 3 }} />

                {reservation.classInfo && (
                  <>
                    <Box sx={{ mb: 3 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                        <FitnessCenter sx={{ color: 'primary.main' }} />
                        <Typography variant="h6" fontWeight={600}>
                          {reservation.classInfo.name}
                        </Typography>
                      </Box>
                      <Typography variant="body2" color="text.secondary" paragraph>
                        {reservation.classInfo.description}
                      </Typography>
                    </Box>

                    <Box sx={{ display: 'grid', gap: 2, mb: 3 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Person sx={{ color: 'text.secondary' }} />
                        <Box>
                          <Typography variant="caption" color="text.secondary">
                            Inštruktor
                          </Typography>
                          <Typography variant="body1">
                            {reservation.classInfo.instructor}
                          </Typography>
                        </Box>
                      </Box>

                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <CalendarToday sx={{ color: 'text.secondary' }} />
                        <Box>
                          <Typography variant="caption" color="text.secondary">
                            Dátum
                          </Typography>
                          <Typography variant="body1">
                            {dayjs(reservation.classInfo.date).format('DD. MMMM YYYY')}
                          </Typography>
                        </Box>
                      </Box>

                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <AccessTime sx={{ color: 'text.secondary' }} />
                        <Box>
                          <Typography variant="caption" color="text.secondary">
                            Čas
                          </Typography>
                          <Typography variant="body1">
                            {reservation.classInfo.time} ({reservation.classInfo.duration} min)
                          </Typography>
                        </Box>
                      </Box>
                    </Box>

                    <Divider sx={{ my: 3 }} />
                  </>
                )}

                <Box sx={{ mb: 3 }}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Vaše údaje
                  </Typography>
                  <Box sx={{ display: 'grid', gap: 1.5, mt: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Person sx={{ color: 'text.secondary', fontSize: 20 }} />
                      <Typography variant="body1">
                        {reservation.firstName} {reservation.lastName}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Email sx={{ color: 'text.secondary', fontSize: 20 }} />
                      <Typography variant="body1">{reservation.email}</Typography>
                    </Box>
                  </Box>
                </Box>

                <Box
                  sx={{
                    mt: 4,
                    p: 2,
                    borderRadius: 2,
                    backgroundColor: 'rgba(76, 175, 80, 0.1)',
                    border: '1px solid rgba(76, 175, 80, 0.3)',
                  }}
                >
                  <Typography variant="body2" color="success.main" sx={{ fontWeight: 500 }}>
                    ✓ Potvrdenie bolo odoslané na váš email
                  </Typography>
                </Box>

                <Box sx={{ mt: 4, display: 'flex', gap: 2, justifyContent: 'center' }}>
                  <Button
                    variant="contained"
                    size="large"
                    startIcon={<Home />}
                    onClick={() => router.push('/')}
                    fullWidth={isMobile}
                  >
                    Späť na hlavnú stránku
                  </Button>
                </Box>
              </CardContent>
            </Card>

            <Box sx={{ textAlign: 'center', mt: 4 }}>
              <Typography variant="body2" color="text.secondary">
                V prípade otázok nás kontaktujte na{' '}
                <Typography
                  component="span"
                  variant="body2"
                  sx={{ color: 'primary.main', fontWeight: 500 }}
                >
                  info@fitness.sk
                </Typography>
              </Typography>
            </Box>
          </Box>
        </Fade>
      </Container>
    </Box>
  );
}