# 🎯 AR Markers

Print these markers to use with the AR Portal experience.

## How to Print

1. Open the `hiro.pdf` file
2. Print at **100% scale** (do not scale/fit to page)
3. Use **cardstock or thick paper** for durability
4. Cut out the marker

## Alternative

If the PDF doesn't work, you can:
1. Open `hiro.png`
2. Print the image directly
3. Or use the [AR.js Marker Generator](https://jeromeetienne.github.io/AR.js/three.js/examples/marker-training/examples/generator.html)

## Custom Markers

To use your own logo as a marker:
1. Go to the [Marker Generator](https://jeromeetienne.github.io/AR.js/three.js/examples/marker-training/examples/generator.html)
2. Upload your image
3. Download the `.patt` file
4. Place it in `assets/markers/`
5. Update `index.html`:
   ```html
   <a-marker type="pattern" url="assets/markers/your-marker.patt">