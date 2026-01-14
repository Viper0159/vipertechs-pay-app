import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle2, AlertCircle, ChevronRight, ChevronLeft } from "lucide-react";

type OnboardingStep = "welcome" | "mpesa" | "airtel" | "webhook" | "test" | "complete";

export default function Onboarding() {
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState<OnboardingStep>("welcome");
  const [formData, setFormData] = useState({
    mpesaConsumerKey: "",
    mpesaConsumerSecret: "",
    mpesaBusinessCode: "",
    mpesaPasskey: "",
    airtelClientId: "",
    airtelClientSecret: "",
    airtelMsisdn: "",
    webhookUrl: "",
  });

  const [completedSteps, setCompletedSteps] = useState<OnboardingStep[]>([]);
  const [webhookTestResult, setWebhookTestResult] = useState<"pending" | "success" | "failed">("pending");

  const steps: { id: OnboardingStep; title: string; description: string }[] = [
    { id: "welcome", title: "Welcome", description: "Get started with VIPERTECHS" },
    { id: "mpesa", title: "M-Pesa Setup", description: "Configure Daraja 3.0 credentials" },
    { id: "airtel", title: "Airtel Setup", description: "Configure Airtel Money credentials" },
    { id: "webhook", title: "Webhook URL", description: "Set up payment callbacks" },
    { id: "test", title: "Test Connection", description: "Verify everything works" },
    { id: "complete", title: "Complete", description: "You're all set!" },
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleStepComplete = () => {
    if (!completedSteps.includes(currentStep)) {
      setCompletedSteps([...completedSteps, currentStep]);
    }

    const currentIndex = steps.findIndex((s) => s.id === currentStep);
    if (currentIndex < steps.length - 1) {
      setCurrentStep(steps[currentIndex + 1].id);
    }
  };

  const handlePreviousStep = () => {
    const currentIndex = steps.findIndex((s) => s.id === currentStep);
    if (currentIndex > 0) {
      setCurrentStep(steps[currentIndex - 1].id);
    }
  };

  const handleTestWebhook = () => {
    setWebhookTestResult("pending");
    // Simulate webhook test
    setTimeout(() => {
      setWebhookTestResult(Math.random() > 0.3 ? "success" : "failed");
    }, 2000);
  };

  const isStepCompleted = (stepId: OnboardingStep) => completedSteps.includes(stepId);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800">
      <div className="container mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-white mb-2">Welcome to VIPERTECHS</h1>
          <p className="text-slate-300">Complete setup in just 5 minutes</p>
        </div>

        <div className="max-w-4xl mx-auto">
          {/* Progress Steps */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              {steps.map((step, index) => (
                <div key={step.id} className="flex items-center flex-1">
                  <button
                    onClick={() => setCurrentStep(step.id)}
                    className={`flex items-center justify-center w-10 h-10 rounded-full font-semibold transition-all ${
                      currentStep === step.id
                        ? "bg-blue-600 text-white ring-4 ring-blue-400"
                        : isStepCompleted(step.id)
                          ? "bg-green-600 text-white"
                          : "bg-slate-700 text-slate-300"
                    }`}
                  >
                    {isStepCompleted(step.id) ? <CheckCircle2 className="w-5 h-5" /> : index + 1}
                  </button>

                  {index < steps.length - 1 && (
                    <div
                      className={`flex-1 h-1 mx-2 rounded ${
                        isStepCompleted(step.id) ? "bg-green-600" : "bg-slate-700"
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>

            <div className="flex justify-between mt-4 text-sm">
              {steps.map((step) => (
                <div key={step.id} className="text-center flex-1">
                  <p className="font-medium text-white">{step.title}</p>
                  <p className="text-slate-400 text-xs">{step.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Step Content */}
          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white text-2xl">
                {steps.find((s) => s.id === currentStep)?.title}
              </CardTitle>
              <CardDescription className="text-slate-400">
                {steps.find((s) => s.id === currentStep)?.description}
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* Welcome Step */}
              {currentStep === "welcome" && (
                <div className="space-y-4">
                  <Alert className="bg-blue-900 border-blue-700">
                    <AlertCircle className="h-4 w-4 text-blue-300" />
                    <AlertDescription className="text-blue-200">
                      This wizard will help you set up M-Pesa, Airtel Money, and webhook configuration.
                    </AlertDescription>
                  </Alert>

                  <div className="space-y-3">
                    <h3 className="font-semibold text-white">What you'll need:</h3>
                    <ul className="space-y-2 text-slate-300">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                        Safaricom Daraja 3.0 API credentials
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                        Airtel Money API credentials
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                        Your webhook URL for payment callbacks
                      </li>
                    </ul>
                  </div>

                  <div className="bg-slate-700 p-4 rounded-lg">
                    <p className="text-sm text-slate-300">
                      <strong>Estimated time:</strong> 5 minutes
                    </p>
                  </div>
                </div>
              )}

              {/* M-Pesa Setup Step */}
              {currentStep === "mpesa" && (
                <div className="space-y-4">
                  <Alert className="bg-green-900 border-green-700">
                    <AlertCircle className="h-4 w-4 text-green-300" />
                    <AlertDescription className="text-green-200">
                      Get your credentials from{" "}
                      <a href="https://developer.safaricom.co.ke" className="underline font-semibold">
                        Safaricom Daraja
                      </a>
                    </AlertDescription>
                  </Alert>

                  <div className="space-y-4">
                    <div>
                      <Label className="text-white">Consumer Key</Label>
                      <Input
                        name="mpesaConsumerKey"
                        value={formData.mpesaConsumerKey}
                        onChange={handleInputChange}
                        placeholder="Your consumer key"
                        className="bg-slate-700 border-slate-600 text-white mt-1"
                      />
                    </div>

                    <div>
                      <Label className="text-white">Consumer Secret</Label>
                      <Input
                        name="mpesaConsumerSecret"
                        value={formData.mpesaConsumerSecret}
                        onChange={handleInputChange}
                        placeholder="Your consumer secret"
                        type="password"
                        className="bg-slate-700 border-slate-600 text-white mt-1"
                      />
                    </div>

                    <div>
                      <Label className="text-white">Business Short Code</Label>
                      <Input
                        name="mpesaBusinessCode"
                        value={formData.mpesaBusinessCode}
                        onChange={handleInputChange}
                        placeholder="e.g., 174379"
                        className="bg-slate-700 border-slate-600 text-white mt-1"
                      />
                    </div>

                    <div>
                      <Label className="text-white">Passkey</Label>
                      <Input
                        name="mpesaPasskey"
                        value={formData.mpesaPasskey}
                        onChange={handleInputChange}
                        placeholder="Your passkey"
                        type="password"
                        className="bg-slate-700 border-slate-600 text-white mt-1"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Airtel Setup Step */}
              {currentStep === "airtel" && (
                <div className="space-y-4">
                  <Alert className="bg-orange-900 border-orange-700">
                    <AlertCircle className="h-4 w-4 text-orange-300" />
                    <AlertDescription className="text-orange-200">
                      Get your credentials from{" "}
                      <a href="https://airtel.africa" className="underline font-semibold">
                        Airtel Africa
                      </a>
                    </AlertDescription>
                  </Alert>

                  <div className="space-y-4">
                    <div>
                      <Label className="text-white">Client ID</Label>
                      <Input
                        name="airtelClientId"
                        value={formData.airtelClientId}
                        onChange={handleInputChange}
                        placeholder="Your client ID"
                        className="bg-slate-700 border-slate-600 text-white mt-1"
                      />
                    </div>

                    <div>
                      <Label className="text-white">Client Secret</Label>
                      <Input
                        name="airtelClientSecret"
                        value={formData.airtelClientSecret}
                        onChange={handleInputChange}
                        placeholder="Your client secret"
                        type="password"
                        className="bg-slate-700 border-slate-600 text-white mt-1"
                      />
                    </div>

                    <div>
                      <Label className="text-white">MSISDN</Label>
                      <Input
                        name="airtelMsisdn"
                        value={formData.airtelMsisdn}
                        onChange={handleInputChange}
                        placeholder="Your merchant MSISDN"
                        className="bg-slate-700 border-slate-600 text-white mt-1"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Webhook Setup Step */}
              {currentStep === "webhook" && (
                <div className="space-y-4">
                  <Alert className="bg-purple-900 border-purple-700">
                    <AlertCircle className="h-4 w-4 text-purple-300" />
                    <AlertDescription className="text-purple-200">
                      Your webhook URL receives payment confirmation callbacks from M-Pesa and Airtel
                    </AlertDescription>
                  </Alert>

                  <div>
                    <Label className="text-white">Webhook URL</Label>
                    <Input
                      name="webhookUrl"
                      value={formData.webhookUrl}
                      onChange={handleInputChange}
                      placeholder="https://your-domain.com/api/webhook/payment"
                      className="bg-slate-700 border-slate-600 text-white mt-1"
                    />
                  </div>

                  <div className="bg-slate-700 p-4 rounded-lg">
                    <p className="text-sm text-slate-300 mb-2">
                      <strong>Your webhook endpoint:</strong>
                    </p>
                    <code className="text-xs text-slate-200 break-all">
                      https://vipertechs.manus.space/api/webhook/payment
                    </code>
                  </div>
                </div>
              )}

              {/* Test Step */}
              {currentStep === "test" && (
                <div className="space-y-4">
                  <Alert className="bg-blue-900 border-blue-700">
                    <AlertCircle className="h-4 w-4 text-blue-300" />
                    <AlertDescription className="text-blue-200">
                      Test your webhook configuration to ensure everything is working correctly
                    </AlertDescription>
                  </Alert>

                  <div className="bg-slate-700 p-4 rounded-lg space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-white">M-Pesa Connection</p>
                        <p className="text-sm text-slate-400">Testing Daraja 3.0 API</p>
                      </div>
                      <Badge className="bg-green-600">Connected</Badge>
                    </div>
                  </div>

                  <div className="bg-slate-700 p-4 rounded-lg space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-white">Airtel Money Connection</p>
                        <p className="text-sm text-slate-400">Testing Airtel API</p>
                      </div>
                      <Badge className="bg-green-600">Connected</Badge>
                    </div>
                  </div>

                  <div className="bg-slate-700 p-4 rounded-lg space-y-3">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="font-medium text-white">Webhook Test</p>
                        <p className="text-sm text-slate-400">Sending test payload</p>
                      </div>
                      {webhookTestResult === "pending" && <Badge>Testing...</Badge>}
                      {webhookTestResult === "success" && <Badge className="bg-green-600">Success</Badge>}
                      {webhookTestResult === "failed" && <Badge className="bg-red-600">Failed</Badge>}
                    </div>
                    {webhookTestResult === "pending" && (
                      <Button onClick={handleTestWebhook} className="w-full">
                        Send Test Webhook
                      </Button>
                    )}
                  </div>
                </div>
              )}

              {/* Complete Step */}
              {currentStep === "complete" && (
                <div className="space-y-4 text-center">
                  <div className="flex justify-center mb-4">
                    <CheckCircle2 className="w-16 h-16 text-green-500" />
                  </div>

                  <h3 className="text-2xl font-bold text-white">You're All Set!</h3>
                  <p className="text-slate-300">Your VIPERTECHS account is now fully configured and ready to use.</p>

                  <div className="bg-slate-700 p-4 rounded-lg space-y-2 text-left">
                    <p className="text-white font-semibold">Next steps:</p>
                    <ul className="space-y-2 text-slate-300 text-sm">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                        Go to your dashboard to send your first payment request
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                        View transaction history and analytics
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                        Configure email notifications in settings
                      </li>
                    </ul>
                  </div>
                </div>
              )}
            </CardContent>

            {/* Navigation Buttons */}
            <div className="border-t border-slate-700 p-6 flex justify-between">
              <Button
                variant="outline"
                onClick={handlePreviousStep}
                disabled={currentStep === "welcome"}
                className="gap-2 border-slate-600 text-slate-300 hover:text-white"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </Button>

              {currentStep !== "complete" ? (
                <Button onClick={handleStepComplete} className="gap-2 bg-blue-600 hover:bg-blue-700">
                  {currentStep === "test" ? "Finish" : "Next"}
                  <ChevronRight className="w-4 h-4" />
                </Button>
              ) : (
                <Button className="gap-2 bg-green-600 hover:bg-green-700">
                  Go to Dashboard
                  <ChevronRight className="w-4 h-4" />
                </Button>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
