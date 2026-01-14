import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getLoginUrl } from "@/const";
import { Link } from "wouter";
import { Send, TrendingUp, Zap, Shield, BarChart3, Clock } from "lucide-react";

export default function Home() {
  const { user, isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        {/* Navigation */}
        <nav className="border-b border-slate-700 bg-slate-900/50 backdrop-blur">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg flex items-center justify-center">
                <Send className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">VIPERTECHS</span>
            </div>
            <Link href="/dashboard">
              <Button>Go to Dashboard</Button>
            </Link>
          </div>
        </nav>

        {/* Hero */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center mb-16">
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
              Send Payment Requests Instantly
            </h1>
            <p className="text-xl text-slate-300 mb-8 max-w-2xl mx-auto">
              Collect payments from customers via M-Pesa, Airtel Money, or Stripe. Simple, fast, and secure.
            </p>
            <div className="flex gap-4 justify-center">
              <Link href="/send-payment">
                <Button size="lg" className="gap-2">
                  <Send className="w-5 h-5" />
                  Send Payment Request
                </Button>
              </Link>
              <Link href="/transactions">
                <Button size="lg" variant="outline">
                  View Transactions
                </Button>
              </Link>
            </div>
          </div>

          {/* Features */}
          <div className="grid md:grid-cols-3 gap-8 mt-20">
            <Card className="bg-slate-800 border-slate-700">
              <CardContent className="pt-6">
                <Zap className="w-8 h-8 text-blue-400 mb-4" />
                <h3 className="text-lg font-semibold text-white mb-2">Instant Delivery</h3>
                <p className="text-slate-400">
                  Payment requests are delivered instantly to customer phones via STK Push or USSD.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-slate-800 border-slate-700">
              <CardContent className="pt-6">
                <Shield className="w-8 h-8 text-green-400 mb-4" />
                <h3 className="text-lg font-semibold text-white mb-2">Secure & Reliable</h3>
                <p className="text-slate-400">
                  Bank-grade security with real-time transaction tracking and webhook confirmations.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-slate-800 border-slate-700">
              <CardContent className="pt-6">
                <BarChart3 className="w-8 h-8 text-purple-400 mb-4" />
                <h3 className="text-lg font-semibold text-white mb-2">Multiple Networks</h3>
                <p className="text-slate-400">
                  Support for M-Pesa, Airtel Money, and Stripe in one unified platform.
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Stats */}
          <div className="grid md:grid-cols-3 gap-8 mt-20 text-center">
            <div>
              <div className="text-4xl font-bold text-blue-400 mb-2">2</div>
              <p className="text-slate-400">Mobile Money Networks</p>
            </div>
            <div>
              <div className="text-4xl font-bold text-green-400 mb-2">100%</div>
              <p className="text-slate-400">Uptime Guarantee</p>
            </div>
            <div>
              <div className="text-4xl font-bold text-purple-400 mb-2">Real-time</div>
              <p className="text-slate-400">Payment Confirmation</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Navigation */}
      <nav className="border-b border-slate-700 bg-slate-900/50 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg flex items-center justify-center">
              <Send className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-white">VIPERTECHS</span>
          </div>
          <a href={getLoginUrl()}>
            <Button>Login</Button>
          </a>
        </div>
      </nav>

      {/* Hero */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
            Send Payment Requests Instantly
          </h1>
          <p className="text-xl text-slate-300 mb-8 max-w-2xl mx-auto">
            Collect payments from customers via M-Pesa, Airtel Money, or Stripe. Simple, fast, and secure.
          </p>
          <a href={getLoginUrl()}>
            <Button size="lg" className="gap-2">
              <Send className="w-5 h-5" />
              Get Started Now
            </Button>
          </a>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 mt-20">
          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="pt-6">
              <Zap className="w-8 h-8 text-blue-400 mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">Instant Delivery</h3>
              <p className="text-slate-400">
                Payment requests are delivered instantly to customer phones via STK Push or USSD.
              </p>
            </CardContent>
          </Card>

          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="pt-6">
              <Shield className="w-8 h-8 text-green-400 mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">Secure & Reliable</h3>
              <p className="text-slate-400">
                Bank-grade security with real-time transaction tracking and webhook confirmations.
              </p>
            </CardContent>
          </Card>

          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="pt-6">
              <BarChart3 className="w-8 h-8 text-purple-400 mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">Multiple Networks</h3>
              <p className="text-slate-400">
                Support for M-Pesa, Airtel Money, and Stripe in one unified platform.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* How it Works */}
        <div className="mt-20">
          <h2 className="text-3xl font-bold text-white text-center mb-12">How It Works</h2>
          <div className="grid md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-lg mx-auto mb-4">
                1
              </div>
              <h3 className="text-white font-semibold mb-2">Enter Details</h3>
              <p className="text-slate-400 text-sm">
                Input customer phone number and payment amount
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-lg mx-auto mb-4">
                2
              </div>
              <h3 className="text-white font-semibold mb-2">Send Request</h3>
              <p className="text-slate-400 text-sm">
                Click send and we deliver it instantly
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-lg mx-auto mb-4">
                3
              </div>
              <h3 className="text-white font-semibold mb-2">Customer Pays</h3>
              <p className="text-slate-400 text-sm">
                Customer receives prompt and completes payment
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-lg mx-auto mb-4">
                4
              </div>
              <h3 className="text-white font-semibold mb-2">Get Confirmed</h3>
              <p className="text-slate-400 text-sm">
                Receive instant confirmation and track status
              </p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-8 mt-20 text-center">
          <div>
            <div className="text-4xl font-bold text-blue-400 mb-2">2</div>
            <p className="text-slate-400">Mobile Money Networks</p>
          </div>
          <div>
            <div className="text-4xl font-bold text-green-400 mb-2">100%</div>
            <p className="text-slate-400">Uptime Guarantee</p>
          </div>
          <div>
            <div className="text-4xl font-bold text-purple-400 mb-2">Real-time</div>
            <p className="text-slate-400">Payment Confirmation</p>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center mt-20">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to get started?</h2>
          <p className="text-slate-300 mb-8">
            Join thousands of merchants collecting payments instantly
          </p>
          <a href={getLoginUrl()}>
            <Button size="lg" className="gap-2">
              <Send className="w-5 h-5" />
              Start Now
            </Button>
          </a>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-700 bg-slate-900/50 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center text-slate-400">
          <p>&copy; 2025 VIPERTECHS Payment Platform. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
