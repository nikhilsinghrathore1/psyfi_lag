"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { useAnalytics } from "@/components/analytics-provider"
import {
  BarChart3,
  TrendingUp,
  Users,
  DollarSign,
  Activity,
  ShoppingCart,
  Zap,
  ArrowUp,
  ArrowDown,
  Target,
  Clock,
} from "lucide-react"

export function AnalyticsPage() {
  const { analytics } = useAnalytics()

  const MetricCard = ({ title, value, change, icon: Icon, trend }: any) => (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold">{value}</p>
            <div className="flex items-center mt-2">
              {trend === "up" ? (
                <ArrowUp className="h-4 w-4 text-green-500 mr-1" />
              ) : (
                <ArrowDown className="h-4 w-4 text-red-500 mr-1" />
              )}
              <span className={`text-sm font-medium ${trend === "up" ? "text-green-500" : "text-red-500"}`}>
                {change}
              </span>
            </div>
          </div>
          <div className="h-12 w-12 bg-primary/10 rounded-lg flex items-center justify-center">
            <Icon className="h-6 w-6 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  )

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold gradient-text">Analytics Dashboard</h1>
        <p className="text-muted-foreground">Track platform performance and user engagement</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Daily Active Users"
          value={analytics.userEngagement.dailyActiveUsers.toLocaleString()}
          change="+12.5%"
          icon={Users}
          trend="up"
        />
        <MetricCard
          title="Total Revenue"
          value={`${analytics.revenueMetrics.totalRevenue} ETH`}
          change="+24.3%"
          icon={DollarSign}
          trend="up"
        />
        <MetricCard
          title="Active Models"
          value={analytics.modelMetrics.activeModels.toLocaleString()}
          change="+8.7%"
          icon={Zap}
          trend="up"
        />
        <MetricCard
          title="Marketplace Volume"
          value={`${analytics.marketplaceMetrics.totalVolume} ETH`}
          change="+15.2%"
          icon={ShoppingCart}
          trend="up"
        />
      </div>

      {/* Analytics Tabs */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="models">Models</TabsTrigger>
          <TabsTrigger value="marketplace">Marketplace</TabsTrigger>
          <TabsTrigger value="revenue">Revenue</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* User Engagement Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Activity className="h-5 w-5" />
                  <span>User Engagement</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 bg-muted/20 rounded-lg flex items-center justify-center">
                  <div className="text-center">
                    <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p className="text-muted-foreground">Engagement chart visualization</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold">{analytics.userEngagement.averageSessionDuration}m</div>
                    <div className="text-sm text-muted-foreground">Avg Session</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">{(analytics.userEngagement.bounceRate * 100).toFixed(1)}%</div>
                    <div className="text-sm text-muted-foreground">Bounce Rate</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Top Performing Models */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Target className="h-5 w-5" />
                  <span>Top Performing Models</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {analytics.modelMetrics.topPerformingModels.map((model, index) => (
                  <div key={model.id} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="h-8 w-8 bg-primary/10 rounded-full flex items-center justify-center">
                        <span className="text-sm font-bold text-primary">#{index + 1}</span>
                      </div>
                      <div>
                        <div className="font-medium">{model.name}</div>
                        <div className="text-sm text-muted-foreground">{model.usage.toLocaleString()} uses</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium text-primary">{model.revenue} ETH</div>
                      <div className="flex items-center text-sm text-muted-foreground">
                        <span className="mr-1">★</span>
                        <span>{model.rating}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Category Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Model Category Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analytics.modelMetrics.categoryDistribution.map((category) => (
                  <div key={category.category} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>{category.category}</span>
                      <span>
                        {category.count} models ({category.percentage}%)
                      </span>
                    </div>
                    <Progress value={category.percentage} className="h-2" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardContent className="p-6 text-center">
                <Users className="h-12 w-12 mx-auto mb-4 text-primary" />
                <div className="text-2xl font-bold">{analytics.userEngagement.dailyActiveUsers.toLocaleString()}</div>
                <div className="text-sm text-muted-foreground">Daily Active Users</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <Users className="h-12 w-12 mx-auto mb-4 text-primary" />
                <div className="text-2xl font-bold">{analytics.userEngagement.weeklyActiveUsers.toLocaleString()}</div>
                <div className="text-sm text-muted-foreground">Weekly Active Users</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <Users className="h-12 w-12 mx-auto mb-4 text-primary" />
                <div className="text-2xl font-bold">{analytics.userEngagement.monthlyActiveUsers.toLocaleString()}</div>
                <div className="text-sm text-muted-foreground">Monthly Active Users</div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>User Engagement Metrics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 bg-muted/20 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p className="text-muted-foreground">User engagement trends chart</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="models" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Model Statistics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Models</span>
                  <span className="font-medium">{analytics.modelMetrics.totalModels}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Active Models</span>
                  <span className="font-medium">{analytics.modelMetrics.activeModels}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Utilization Rate</span>
                  <span className="font-medium">
                    {((analytics.modelMetrics.activeModels / analytics.modelMetrics.totalModels) * 100).toFixed(1)}%
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Model Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-48 bg-muted/20 rounded-lg flex items-center justify-center">
                  <div className="text-center">
                    <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p className="text-muted-foreground">Model performance chart</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="marketplace" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardContent className="p-6 text-center">
                <DollarSign className="h-12 w-12 mx-auto mb-4 text-primary" />
                <div className="text-2xl font-bold">{analytics.marketplaceMetrics.totalVolume} ETH</div>
                <div className="text-sm text-muted-foreground">Total Volume</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <ShoppingCart className="h-12 w-12 mx-auto mb-4 text-primary" />
                <div className="text-2xl font-bold">{analytics.marketplaceMetrics.totalTransactions}</div>
                <div className="text-sm text-muted-foreground">Total Transactions</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <TrendingUp className="h-12 w-12 mx-auto mb-4 text-primary" />
                <div className="text-2xl font-bold">{analytics.marketplaceMetrics.averagePrice} ETH</div>
                <div className="text-sm text-muted-foreground">Average Price</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <Users className="h-12 w-12 mx-auto mb-4 text-primary" />
                <div className="text-2xl font-bold">{analytics.marketplaceMetrics.topSellers.length}</div>
                <div className="text-sm text-muted-foreground">Top Sellers</div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Price History</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 bg-muted/20 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <TrendingUp className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p className="text-muted-foreground">Price history chart</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="revenue" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardContent className="p-6 text-center">
                <DollarSign className="h-12 w-12 mx-auto mb-4 text-primary" />
                <div className="text-2xl font-bold">{analytics.revenueMetrics.totalRevenue} ETH</div>
                <div className="text-sm text-muted-foreground">Total Revenue</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <Clock className="h-12 w-12 mx-auto mb-4 text-primary" />
                <div className="text-2xl font-bold">{analytics.revenueMetrics.monthlyRevenue} ETH</div>
                <div className="text-sm text-muted-foreground">Monthly Revenue</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <TrendingUp className="h-12 w-12 mx-auto mb-4 text-primary" />
                <div className="text-2xl font-bold">+{(analytics.revenueMetrics.revenueGrowth * 100).toFixed(1)}%</div>
                <div className="text-sm text-muted-foreground">Growth Rate</div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Revenue by Category</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analytics.revenueMetrics.revenueByCategory.map((category) => (
                  <div key={category.category} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>{category.category}</span>
                      <span>
                        {category.revenue} ETH ({category.percentage}%)
                      </span>
                    </div>
                    <Progress value={category.percentage} className="h-2" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
