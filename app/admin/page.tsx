'use client';

import { useState } from 'react';
import {
  Container,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Box,
  TextField,
  Alert,
  Card,
  CardContent,
  Grid,
  Chip,
} from '@mui/material';
import { Refresh, Delete } from '@mui/icons-material';

export default function AdminPage() {
  const [apiKey, setApiKey] = useState('');
  const [data, setData] = useState<{
    environment: string;
    stats: {
      totalReservations: number;
      classCounts: Record<string, number>;
    };
    reservations: Array<{
      id: string;
      classId: string;
      firstName: string;
      lastName: string;
      email: string;
      createdAt: string;
    }>;
    count: number;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchReservations = async () => {
    if (!apiKey) {
      setError('Zadejte API klíč');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      const response = await fetch('/api/admin/reservations', {
        headers: {
          'x-api-key': apiKey,
        },
      });

      if (!response.ok) {
        throw new Error('Unauthorized');
      }

      const result = await response.json();
      setData(result);
    } catch {
      setError('Neplatný API klíč nebo chyba serveru');
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  const resetData = async (classId?: string) => {
    if (!confirm(`Opravdu chcete resetovat ${classId ? `třídu ${classId}` : 'všechna data'}?`)) {
      return;
    }

    setLoading(true);
    
    try {
      const url = classId 
        ? `/api/admin/reservations?classId=${classId}`
        : '/api/admin/reservations';
        
      const response = await fetch(url, {
        method: 'DELETE',
        headers: {
          'x-api-key': apiKey,
        },
      });

      if (response.ok) {
        alert('Data byla úspěšně resetována');
        fetchReservations();
      }
    } catch {
      setError('Chyba při resetování dat');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #0A0A0B 0%, #1A1A1B 100%)',
      py: 4
    }}>
      <Container maxWidth="lg">
        <Typography variant="h3" gutterBottom sx={{ color: 'white', mb: 4 }}>
          Admin Panel
        </Typography>

        {!data && (
          <Card sx={{ mb: 4 }}>
            <CardContent>
              <TextField
                fullWidth
                label="API Klíč"
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                sx={{ mb: 2 }}
              />
              <Button 
                variant="contained" 
                onClick={fetchReservations}
                disabled={loading || !apiKey}
              >
                Přihlásit
              </Button>
            </CardContent>
          </Card>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {data && (
          <>
            <Grid container spacing={3} sx={{ mb: 4 }}>
              <Grid item xs={12} md={3}>
                <Card>
                  <CardContent>
                    <Typography variant="h6">Prostředí</Typography>
                    <Chip 
                      label={data.environment} 
                      color={data.environment === 'production' ? 'error' : 'warning'}
                      sx={{ mt: 1 }}
                    />
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={3}>
                <Card>
                  <CardContent>
                    <Typography variant="h6">Celkem rezervací</Typography>
                    <Typography variant="h3">{data.stats.totalReservations}</Typography>
                  </CardContent>
                </Card>
              </Grid>
              {Object.entries(data.stats.classCounts).map(([name, count]) => (
                <Grid item xs={12} md={3} key={name}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6">{name}</Typography>
                      <Typography variant="h3">{count as number}</Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>

            <Box sx={{ mb: 2, display: 'flex', gap: 2 }}>
              <Button 
                variant="contained" 
                startIcon={<Refresh />}
                onClick={fetchReservations}
              >
                Obnovit
              </Button>
              <Button 
                variant="contained" 
                color="error"
                startIcon={<Delete />}
                onClick={() => resetData()}
              >
                Reset všech dat
              </Button>
            </Box>

            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>ID</TableCell>
                    <TableCell>Třída</TableCell>
                    <TableCell>Jméno</TableCell>
                    <TableCell>Příjmení</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Datum vytvoření</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {data.reservations.map((reservation) => (
                    <TableRow key={reservation.id}>
                      <TableCell>{reservation.id}</TableCell>
                      <TableCell>{reservation.classId}</TableCell>
                      <TableCell>{reservation.firstName}</TableCell>
                      <TableCell>{reservation.lastName}</TableCell>
                      <TableCell>{reservation.email}</TableCell>
                      <TableCell>
                        {new Date(reservation.createdAt).toLocaleString('cs-CZ')}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </>
        )}
      </Container>
    </Box>
  );
}