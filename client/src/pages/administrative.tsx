import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Lock, BarChart3, Users, Globe, ArrowLeft, LogOut } from "lucide-react";
import { Link } from "wouter";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

interface AnalyticsData {
  totals: {
    allTimeVisits: number;
    allTimeUnique: number;
    last24hVisits: number;
    last24hUnique: number;
    todayVisits: number;
    todayUnique: number;
    lastWeekVisits: number;
    lastWeekUnique: number;
    lastMonthVisits: number;
    lastMonthUnique: number;
  };
  hourly: { label: string; visits: number }[];
  daily: { label: string; visits: number; unique: number }[];
  countries: { name: string; count: number }[];
  cities: { name: string; count: number }[];
  recentVisits: {
    id: number;
    visitorId: string;
    path: string | null;
    country: string | null;
    region: string | null;
    city: string | null;
    timestamp: string;
  }[];
}

const PIE_COLORS = ["#2563eb", "#16a34a", "#d97706", "#dc2626", "#7c3aed", "#0891b2", "#be185d", "#65a30d", "#475569", "#9333ea"];

export default function Administrative() {
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const statusQuery = useQuery<{ authenticated: boolean }>({
    queryKey: ["/api/analytics/status"],
  });

  const authenticated = statusQuery.data?.authenticated === true;

  const analyticsQuery = useQuery<AnalyticsData>({
    queryKey: ["/api/analytics"],
    enabled: authenticated,
    refetchInterval: 60000,
  });

  const loginMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/analytics/login", { password });
      return res.json();
    },
    onSuccess: () => {
      setLoginError("");
      queryClient.invalidateQueries({ queryKey: ["/api/analytics/status"] });
      queryClient.invalidateQueries({ queryKey: ["/api/analytics"] });
    },
    onError: () => {
      setLoginError("Incorrect password. Please try again.");
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/analytics/logout", {});
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/analytics/status"] });
    },
  });

  if (statusQuery.isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-muted-foreground" data-testid="text-loading">Loading...</p>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4">
        <Card className="w-full max-w-sm">
          <CardHeader className="text-center">
            <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
              <Lock className="h-6 w-6 text-muted-foreground" />
            </div>
            <CardTitle data-testid="text-admin-title">Administrative</CardTitle>
            <p className="text-sm text-muted-foreground">Enter the password to view visitor analytics.</p>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                loginMutation.mutate();
              }}
              className="space-y-3"
            >
              <Input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                data-testid="input-admin-password"
              />
              {loginError && (
                <p className="text-sm text-red-600" data-testid="text-login-error">{loginError}</p>
              )}
              <Button type="submit" className="w-full" disabled={loginMutation.isPending} data-testid="button-admin-login">
                {loginMutation.isPending ? "Checking..." : "Enter"}
              </Button>
              <Link href="/">
                <Button type="button" variant="ghost" className="w-full" data-testid="link-back-home">
                  <ArrowLeft className="mr-2 h-4 w-4" /> Back to the book
                </Button>
              </Link>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  const data = analyticsQuery.data;

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b border-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <BarChart3 className="h-5 w-5 text-primary" />
            <h1 className="font-semibold text-foreground" data-testid="text-page-title">Administrative — Visitor Analytics</h1>
          </div>
          <div className="flex items-center space-x-2">
            <Link href="/">
              <Button variant="outline" size="sm" data-testid="button-back-book">
                <ArrowLeft className="mr-1 h-4 w-4" /> Book
              </Button>
            </Link>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => logoutMutation.mutate()}
              data-testid="button-admin-logout"
            >
              <LogOut className="mr-1 h-4 w-4" /> Log out
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {analyticsQuery.isLoading && (
          <p className="text-muted-foreground" data-testid="text-analytics-loading">Loading analytics...</p>
        )}

        {data && (
          <>
            {/* Stat cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              <StatCard title="All Time" visits={data.totals.allTimeVisits} unique={data.totals.allTimeUnique} testId="stat-alltime" />
              <StatCard title="Last 24 Hours" visits={data.totals.last24hVisits} unique={data.totals.last24hUnique} testId="stat-24h" />
              <StatCard title="Today" visits={data.totals.todayVisits} unique={data.totals.todayUnique} testId="stat-today" />
              <StatCard title="Last 7 Days" visits={data.totals.lastWeekVisits} unique={data.totals.lastWeekUnique} testId="stat-week" />
              <StatCard title="Last 30 Days" visits={data.totals.lastMonthVisits} unique={data.totals.lastMonthUnique} testId="stat-month" />
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Visits — Last 24 Hours (hourly)</CardTitle>
                </CardHeader>
                <CardContent className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.hourly}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="label" tick={{ fontSize: 11 }} interval={2} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="visits" fill="#2563eb" name="Visits" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Visits — Last 30 Days (daily)</CardTitle>
                </CardHeader>
                <CardContent className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data.daily}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="label" tick={{ fontSize: 11 }} interval={4} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="visits" stroke="#2563eb" name="Total visits" strokeWidth={2} dot={false} />
                      <Line type="monotone" dataKey="unique" stroke="#16a34a" name="Unique visitors" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* Geography */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center">
                    <Globe className="mr-2 h-4 w-4" /> Visits by Country
                  </CardTitle>
                </CardHeader>
                <CardContent className="h-80">
                  {data.countries.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No geographic data yet.</p>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={data.countries.slice(0, 10)}
                          dataKey="count"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          outerRadius={100}
                          label={(entry) => entry.name}
                        >
                          {data.countries.slice(0, 10).map((_, i) => (
                            <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center">
                    <Users className="mr-2 h-4 w-4" /> Top Locations
                  </CardTitle>
                </CardHeader>
                <CardContent className="max-h-80 overflow-y-auto">
                  {data.cities.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No location data yet.</p>
                  ) : (
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-left text-muted-foreground border-b">
                          <th className="py-1 pr-2">Location</th>
                          <th className="py-1 text-right">Visits</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.cities.map((c, i) => (
                          <tr key={i} className="border-b border-border/50" data-testid={`row-city-${i}`}>
                            <td className="py-1 pr-2">{c.name}</td>
                            <td className="py-1 text-right font-medium">{c.count}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* All visits */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Recent Visits (latest 100)</CardTitle>
              </CardHeader>
              <CardContent className="max-h-96 overflow-y-auto">
                {data.recentVisits.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No visits recorded yet.</p>
                ) : (
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-muted-foreground border-b">
                        <th className="py-1 pr-2">Time</th>
                        <th className="py-1 pr-2">Visitor</th>
                        <th className="py-1 pr-2">Page</th>
                        <th className="py-1">Location</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.recentVisits.map((v) => (
                        <tr key={v.id} className="border-b border-border/50" data-testid={`row-visit-${v.id}`}>
                          <td className="py-1 pr-2 whitespace-nowrap">{new Date(v.timestamp).toLocaleString()}</td>
                          <td className="py-1 pr-2 font-mono text-xs">{v.visitorId.slice(0, 12)}</td>
                          <td className="py-1 pr-2">{v.path || "-"}</td>
                          <td className="py-1">
                            {v.city || v.country
                              ? [v.city, v.region, v.country].filter(Boolean).join(", ")
                              : "Unknown"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </main>
    </div>
  );
}

function StatCard({ title, visits, unique, testId }: { title: string; visits: number; unique: number; testId: string }) {
  return (
    <Card data-testid={testId}>
      <CardContent className="pt-4">
        <p className="text-xs text-muted-foreground uppercase tracking-wide">{title}</p>
        <p className="text-2xl font-bold text-foreground">{visits}</p>
        <p className="text-xs text-muted-foreground">{unique} unique</p>
      </CardContent>
    </Card>
  );
}
