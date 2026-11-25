#!/bin/bash
# Switch to the Coffee theme
echo "Switching frontend to Coffee theme..."
git checkout theme-coffee -- frontend/src public/
npm run build
echo "Successfully switched to the Coffee theme! ☕"
