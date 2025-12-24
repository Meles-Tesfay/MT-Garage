import { SignIn } from "@clerk/clerk-react";

const Login = () => {
    return (
        <div className="min-h-screen w-full flex items-center justify-center bg-background relative overflow-hidden">
            {/* Background Effects */}
            <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-primary/30 rounded-full blur-[120px] animate-float" />
            <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-accent/20 rounded-full blur-[120px] animate-float" style={{ animationDelay: '2s' }} />

            <div className="z-10 bg-black/20 backdrop-blur-2xl p-8 rounded-3xl border border-white/10 shadow-2xl">
                <div className="mb-8 text-center">
                    <h1 className="text-3xl font-bold text-white mb-2">Welcome Back</h1>
                    <p className="text-muted-foreground">Sign in to access your dashboard</p>
                </div>
                <SignIn
                    appearance={{
                        variables: {
                            colorPrimary: '#0080ff', // Electric Blue
                            colorBackground: '#09090b', // Deep dark background
                            colorText: 'white',
                            colorInputBackground: '#18181b', // Slightly lighter
                            colorInputText: 'white',
                            colorTextSecondary: '#a1a1aa',
                        },
                        layout: {
                            socialButtonsPlacement: 'top',
                            showOptionalFields: false
                        },
                        elements: {
                            formButtonPrimary: 'bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20',
                            card: 'bg-transparent shadow-none p-0',
                            headerTitle: 'hidden',
                            headerSubtitle: 'hidden',
                            footer: 'bg-transparent',
                            footerAction: 'bg-transparent',

                            // Identity Preview (Last Used)
                            identityPreview: 'bg-white/5 border border-white/10',
                            identityPreviewText: 'text-white',
                            identityPreviewEditButton: 'text-primary hover:text-primary/90',

                            // Social Buttons
                            socialButtonsBlockButton: 'bg-white/5 hover:bg-white/10 border border-white/10 text-white',
                            socialButtonsBlockButtonText: 'text-white font-semibold',
                            socialButtonsBlockButtonArrow: 'text-white',

                            // Divider
                            dividerLine: 'bg-white/10',
                            dividerText: 'text-muted-foreground',

                            // Form Fields
                            formFieldLabel: 'text-muted-foreground',
                            formFieldInput: 'bg-white/10 border-white/20 text-white focus:border-primary transition-colors',

                            // Footer Links
                            footerActionText: 'text-muted-foreground',
                            footerActionLink: 'text-primary hover:text-primary/90'
                        }
                    }}
                />
            </div>
        </div>
    );
};

export default Login;
