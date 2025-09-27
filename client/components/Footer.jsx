export default function Footer() {
  return (
    <footer className="mt-16 border-t bg-background">
      <div className="container mx-auto py-10 text-center text-sm text-muted-foreground">
        <p>© {new Date().getFullYear()} CareBridge Health. All rights reserved.</p>
      </div>
    </footer>
  );
}
