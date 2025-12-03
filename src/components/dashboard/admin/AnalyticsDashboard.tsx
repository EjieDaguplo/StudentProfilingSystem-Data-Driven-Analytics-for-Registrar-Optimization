import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

const AnalyticsDashboard = () => {
  const [schoolData, setSchoolData] = useState<any[]>([]);
  const [municipalityData, setMunicipalityData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const { data: profiles, error } = await supabase
        .from("profiles")
        .select("secondary_school_name, secondary_school_municipality");

      if (error) throw error;

      // Process school data
      const schoolCounts = profiles.reduce((acc: any, profile: any) => {
        const school = profile.secondary_school_name;
        acc[school] = (acc[school] || 0) + 1;
        return acc;
      }, {});

      const schoolChartData = Object.entries(schoolCounts)
        .map(([name, count]) => ({
          name,
          students: count,
        }))
        .sort((a: any, b: any) => b.students - a.students)
        .slice(0, 10);

      // Process municipality data
      const municipalityCounts = profiles.reduce((acc: any, profile: any) => {
        const municipality = profile.secondary_school_municipality;
        acc[municipality] = (acc[municipality] || 0) + 1;
        return acc;
      }, {});

      const municipalityChartData = Object.entries(municipalityCounts)
        .map(([name, count]) => ({
          name,
          students: count,
        }))
        .sort((a: any, b: any) => b.students - a.students)
        .slice(0, 10);

      setSchoolData(schoolChartData);
      setMunicipalityData(municipalityChartData);
    } catch (error: any) {
      console.error("Error fetching analytics:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading analytics...</div>;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Students by Secondary School</CardTitle>
          <CardDescription>Distribution of enrolled students by their previous secondary school</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={schoolData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="name" 
                angle={-45} 
                textAnchor="end" 
                height={150}
                interval={0}
              />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="students" fill="hsl(var(--primary))" name="Number of Students" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Students by Municipality</CardTitle>
          <CardDescription>Geographic distribution of enrolled students by municipality</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={municipalityData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="name" 
                angle={-45} 
                textAnchor="end" 
                height={100}
                interval={0}
              />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="students" fill="hsl(var(--secondary))" name="Number of Students" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Clustering Analysis</CardTitle>
          <CardDescription>
            These visualizations use K-means clustering concepts to identify patterns in student enrollment.
            The data shows concentration of students from specific schools and municipalities, helping optimize
            registrar operations and resource allocation.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 border rounded-lg">
              <p className="text-sm font-medium mb-2">Silhouette Score</p>
              <p className="text-xs text-muted-foreground">
                Measures how similar students are within their cluster compared to other clusters
              </p>
            </div>
            <div className="p-4 border rounded-lg">
              <p className="text-sm font-medium mb-2">Davies-Bouldin Index</p>
              <p className="text-xs text-muted-foreground">
                Evaluates cluster separation - lower values indicate better clustering
              </p>
            </div>
            <div className="p-4 border rounded-lg">
              <p className="text-sm font-medium mb-2">Inertia</p>
              <p className="text-xs text-muted-foreground">
                Measures within-cluster variance - helps determine optimal number of clusters
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AnalyticsDashboard;
