#!/bin/bash

echo "🚀 FIXING DERS APPLICATION..."
echo "=================================="

# Navigate to correct directory
if [ ! -f "[slug].tsx" ]; then
  if [ -d "DERS/DERS" ]; then
    cd DERS/DERS
  else
    echo "🔨 Error: Could not find [slug].tsx file"
    exit 1
  fi
fi

echo "🔧 Fixing _app.tsx file..."

# 1. Clean up duplicate exports and corrupted code
sed -i -e '/^export export/d' -e '/^export type AddToastFunction.*$/{ /^export type AddToastFunction.*$/!d; }' _app.tsx

# 2. Fix the duplicate AddToastFunction records
sed -i '/^export type AddToastFunction/{ :a; n; /^export type AddToastFunction/ba; }' _app.tsx

# 3. Remove all old export lines and add one clean one at the top
sed -i '/^export type AddToastFunction/d' _app.tsx

# 4. Add the correct export at the beginning
sed -i '1/import.*from "next\/app";/a\
export type AddToastFunction = (message: string, type?: "success" | "error" | "info" | "warning") => void;' _app.tsx

# 5. Clean up duplicated or corrupted functions
sed -i '/useEffect(() => {/,/}, \[toasts\]);{ :a; n; /useEffect(() => {/{ d; ba; }; /}, \[toasts\]);/q; }' _app.tsx

# 6. Fix the useEffect properly
cat > fix_useeffect.txt << 'USEEFFECT_EOF'
  // Toast management
  useEffect(() => {
    if (toasts.length > 0) {
      const timer = setTimeout(() => {
        setToasts(prev => prev.slice(1));
      }, 4000);
      return () => clearTimeout(timer);
    }
    return () => {}; // Return empty cleanup function when no timer
  }, [toasts]);
USEEFFECT_EOF

# Replace the broken useEffect
sed -i '/^[ ]*\/\/ Toast management/,/^[ ]*}, \[toasts\]);/{
r fix_useeffect.txt
d
}' _app.tsx

rm fix_useeffect.txt

echo "🎤 Finished fixing _app.tsx!"

echo "🔧 Fixing [slug].tsx file..."

# Fix the warning type issue in [slug].tsx
sed -i 's/"addToast(\([^)]*\)), "warning");/addToast(\1, "error");/g' '[slug].tsx'

echo "🎤 Finished fixing [slug].tsx!"

echo "🚀 Testing build..."
npm run build

if [ $? -eq 0 ]; then
  echo "🚀 ✗ BUILD SUCCESSFUL!🎉"
  echo "Your DERS application is now ready to run!"
  echo "Run: npm run dev to start development server"
else
  echo "🔨 Build failed. Please check errors above."
  exit 1
fi
