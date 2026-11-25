#!/bin/bash
# Script to revert to the Bitly design theme
echo "Reverting frontend to Bitly theme..."
cp -r backups/bitly-theme/frontend-src/* frontend/src/
cp -r backups/bitly-theme/public/* public/
npm run build
echo "Successfully reverted to the Bitly theme! 🚀"
