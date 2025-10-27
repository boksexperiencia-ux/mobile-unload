#!/bin/bash

# NestQuest Release Preparation Script
# This script automates the preparation of app store releases

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BUILD_DIR="$PROJECT_ROOT/build"
ASSETS_DIR="$PROJECT_ROOT/app-store"
SCREENSHOTS_DIR="$ASSETS_DIR/screenshots"

# Functions
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

check_dependencies() {
    log_info "Checking dependencies..."
    
    # Check if Node.js is installed
    if ! command -v node &> /dev/null; then
        log_error "Node.js is not installed. Please install Node.js first."
        exit 1
    fi
    
    # Check if Expo CLI is installed
    if ! command -v expo &> /dev/null; then
        log_error "Expo CLI is not installed. Please install with: npm install -g @expo/cli"
        exit 1
    fi
    
    # Check if EAS CLI is installed
    if ! command -v eas &> /dev/null; then
        log_error "EAS CLI is not installed. Please install with: npm install -g @expo/eas-cli"
        exit 1
    fi
    
    log_success "All dependencies are installed"
}

validate_version() {
    local version=$1
    if [[ ! $version =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
        log_error "Invalid version format. Use semantic versioning (e.g., 1.2.3)"
        exit 1
    fi
}

update_version() {
    local version=$1
    log_info "Updating version to $version..."
    
    # Update app.json
    if [[ "$OSTYPE" == "darwin"* ]]; then
        # macOS
        sed -i '' "s/\"version\": \".*\"/\"version\": \"$version\"/" "$PROJECT_ROOT/app.json"
    else
        # Linux
        sed -i "s/\"version\": \".*\"/\"version\": \"$version\"/" "$PROJECT_ROOT/app.json"
    fi
    
    # Update package.json
    if [[ "$OSTYPE" == "darwin"* ]]; then
        # macOS
        sed -i '' "s/\"version\": \".*\"/\"version\": \"$version\"/" "$PROJECT_ROOT/package.json"
    else
        # Linux
        sed -i "s/\"version\": \".*\"/\"version\": \"$version\"/" "$PROJECT_ROOT/package.json"
    fi
    
    log_success "Version updated to $version"
}

run_tests() {
    log_info "Running tests..."
    
    cd "$PROJECT_ROOT"
    
    # Install dependencies if needed
    if [ ! -d "node_modules" ]; then
        log_info "Installing dependencies..."
        npm install
    fi
    
    # Run linting
    log_info "Running ESLint..."
    npm run lint
    
    # Run type checking
    log_info "Running TypeScript type checking..."
    npx tsc --noEmit
    
    # Run unit tests
    log_info "Running unit tests..."
    npm test -- --watchAll=false --coverage
    
    log_success "All tests passed"
}

build_app() {
    local platform=$1
    log_info "Building app for $platform..."
    
    cd "$PROJECT_ROOT"
    
    case $platform in
        "ios")
            eas build --platform ios --profile production
            ;;
        "android")
            eas build --platform android --profile production
            ;;
        "all")
            eas build --platform all --profile production
            ;;
        *)
            log_error "Invalid platform. Use 'ios', 'android', or 'all'"
            exit 1
            ;;
    esac
    
    log_success "Build completed for $platform"
}

generate_changelog() {
    local version=$1
    local changelog_file="$ASSETS_DIR/CHANGELOG.md"
    
    log_info "Generating changelog for version $version..."
    
    # Create changelog entry
    local date=$(date +"%Y-%m-%d")
    local changelog_entry="## Version $version - $date\n\n### New Features\n- \n\n### Improvements\n- \n\n### Bug Fixes\n- \n\n### Technical Updates\n- \n\n"
    
    # Prepend to changelog file
    if [ -f "$changelog_file" ]; then
        echo -e "$changelog_entry$(cat $changelog_file)" > "$changelog_file"
    else
        echo -e "$changelog_entry" > "$changelog_file"
    fi
    
    log_success "Changelog template generated. Please edit $changelog_file"
}

validate_assets() {
    log_info "Validating app store assets..."
    
    # Check if required directories exist
    if [ ! -d "$ASSETS_DIR" ]; then
        log_error "App store assets directory not found: $ASSETS_DIR"
        exit 1
    fi
    
    # Check for required files
    local required_files=(
        "app-description.md"
        "privacy-policy.md"
        "terms-of-service.md"
    )
    
    for file in "${required_files[@]}"; do
        if [ ! -f "$ASSETS_DIR/$file" ]; then
            log_warning "Missing required file: $file"
        fi
    done
    
    # Check for screenshots directory
    if [ ! -d "$SCREENSHOTS_DIR" ]; then
        log_warning "Screenshots directory not found. Create $SCREENSHOTS_DIR and add screenshots."
    fi
    
    log_success "Asset validation completed"
}

create_release_notes() {
    local version=$1
    local release_notes_file="$BUILD_DIR/release-notes-$version.txt"
    
    log_info "Creating release notes for version $version..."
    
    # Create build directory if it doesn't exist
    mkdir -p "$BUILD_DIR"
    
    # Extract release notes from changelog
    if [ -f "$ASSETS_DIR/CHANGELOG.md" ]; then
        # Extract the latest version's notes
        awk "/## Version $version/,/## Version [0-9]/" "$ASSETS_DIR/CHANGELOG.md" | head -n -1 > "$release_notes_file"
        log_success "Release notes created: $release_notes_file"
    else
        log_warning "No changelog found. Creating template release notes."
        cat > "$release_notes_file" << EOF
Version $version Release Notes

🎉 New Features
- 

✨ Improvements
- 

🐛 Bug Fixes
- 

🔧 Technical Updates
- 
EOF
    fi
}

submit_to_stores() {
    local platform=$1
    log_info "Preparing submission for $platform..."
    
    case $platform in
        "ios")
            log_info "For iOS submission:"
            echo "1. Open Xcode and archive your build"
            echo "2. Upload to App Store Connect"
            echo "3. Fill in app information and metadata"
            echo "4. Submit for review"
            ;;
        "android")
            log_info "For Android submission:"
            echo "1. Upload APK/AAB to Google Play Console"
            echo "2. Fill in store listing information"
            echo "3. Set up release management"
            echo "4. Submit for review"
            ;;
        *)
            log_error "Invalid platform for submission"
            exit 1
            ;;
    esac
}

cleanup() {
    log_info "Cleaning up temporary files..."
    
    # Remove build artifacts if needed
    if [ -d "$PROJECT_ROOT/.expo" ]; then
        rm -rf "$PROJECT_ROOT/.expo"
    fi
    
    log_success "Cleanup completed"
}

show_help() {
    echo "NestQuest Release Preparation Script"
    echo ""
    echo "Usage: $0 [COMMAND] [OPTIONS]"
    echo ""
    echo "Commands:"
    echo "  prepare VERSION     Prepare a new release with the specified version"
    echo "  build PLATFORM      Build the app for the specified platform (ios|android|all)"
    echo "  test               Run all tests and validations"
    echo "  validate           Validate app store assets"
    echo "  help               Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0 prepare 1.2.3"
    echo "  $0 build ios"
    echo "  $0 test"
    echo "  $0 validate"
}

main() {
    case $1 in
        "prepare")
            if [ -z "$2" ]; then
                log_error "Version number required for prepare command"
                show_help
                exit 1
            fi
            
            local version=$2
            validate_version "$version"
            
            log_info "Preparing release $version..."
            check_dependencies
            update_version "$version"
            run_tests
            validate_assets
            generate_changelog "$version"
            create_release_notes "$version"
            
            log_success "Release $version prepared successfully!"
            log_info "Next steps:"
            echo "1. Edit the changelog: $ASSETS_DIR/CHANGELOG.md"
            echo "2. Review release notes: $BUILD_DIR/release-notes-$version.txt"
            echo "3. Run: $0 build [platform]"
            ;;
            
        "build")
            if [ -z "$2" ]; then
                log_error "Platform required for build command (ios|android|all)"
                exit 1
            fi
            
            check_dependencies
            build_app "$2"
            ;;
            
        "test")
            check_dependencies
            run_tests
            ;;
            
        "validate")
            validate_assets
            ;;
            
        "help"|"--help"|"-h")
            show_help
            ;;
            
        *)
            log_error "Unknown command: $1"
            show_help
            exit 1
            ;;
    esac
}

# Run main function with all arguments
main "$@"