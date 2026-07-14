package services

import (
	"encoding/json"
	"fmt"
	"regexp"
	"strings"

	"landing-page-generator/internal/templates"
)

type businessMatch struct {
	templateID   string
	keywords     []string
	defaultBrand string
	tagline      string
	heroHeadline func(location, brand string) string
	heroSub      func(location string) string
}

var businessMatches = []businessMatch{
	{
		templateID:   "coffee-shop",
		keywords:     []string{"coffee", "cafe", "café", "espresso", "roastery", "barista"},
		defaultBrand: "Roast & Co.",
		tagline:      "Artisan coffee",
		heroHeadline: func(location, _ string) string {
			if location != "" {
				return "London's Finest Coffee Experience"
			}
			return "Craft Coffee, Crafted Daily"
		},
		heroSub: func(location string) string {
			if location != "" {
				return fmt.Sprintf("Serving %s with single-origin beans and expert baristas.", location)
			}
			return "Single-origin beans, expertly roasted and brewed to perfection."
		},
	},
	{
		templateID:   "travel",
		keywords:     []string{"hotel", "luxury", "resort", "hospitality", "suite", "spa"},
		defaultBrand: "Grand Luxe",
		tagline:      "Luxury hospitality",
		heroHeadline: func(_, _ string) string { return "Experience Luxury Redefined" },
		heroSub: func(location string) string {
			if location != "" {
				return fmt.Sprintf("Five-star accommodations in the heart of %s.", location)
			}
			return "World-class amenities, exquisite dining, and unforgettable stays."
		},
	},
	{
		templateID:   "gym",
		keywords:     []string{"gym", "fitness", "workout", "training", "crossfit", "yoga studio"},
		defaultBrand: "Iron Forge Gym",
		tagline:      "Transform your body",
		heroHeadline: func(_, _ string) string { return "Unleash Your Potential" },
		heroSub: func(location string) string {
			if location != "" {
				return fmt.Sprintf("Premium fitness in %s with expert coaches and modern equipment.", location)
			}
			return "State-of-the-art equipment, expert trainers, and a motivating community."
		},
	},
	{
		templateID:   "medical",
		keywords:     []string{"hospital", "clinic", "medical", "healthcare", "doctor", "health center", "physician"},
		defaultBrand: "HealthCare Plus",
		tagline:      "Your health, our priority",
		heroHeadline: func(_, _ string) string { return "Compassionate Care You Can Trust" },
		heroSub: func(location string) string {
			if location != "" {
				return fmt.Sprintf("Trusted healthcare for families across %s.", location)
			}
			return "Board-certified physicians, modern facilities, and patient-centered care."
		},
	},
	{
		templateID:   "school",
		keywords:     []string{"school", "academy", "education", "university", "college", "learning", "students"},
		defaultBrand: "Bright Future Academy",
		tagline:      "Excellence in education",
		heroHeadline: func(_, _ string) string { return "Nurturing Tomorrow's Leaders" },
		heroSub: func(location string) string {
			if location != "" {
				return fmt.Sprintf("Quality education for students in %s and beyond.", location)
			}
			return "STEM-focused programs, small classes, and holistic student development."
		},
	},
	{
		templateID:   "restaurant",
		keywords:     []string{"restaurant", "dining", "bistro", "kitchen", "chef", "cuisine", "food"},
		defaultBrand: "Bella Vista",
		tagline:      "Fine dining experience",
		heroHeadline: func(location, _ string) string {
			if location != "" {
				return fmt.Sprintf("Authentic Cuisine in %s", location)
			}
			return "Authentic Italian Cuisine"
		},
		heroSub: func(_ string) string {
			return "Farm-to-table ingredients, handcrafted dishes, and an unforgettable atmosphere."
		},
	},
	{
		templateID:   "real-estate",
		keywords:     []string{"real estate", "property", "realtor", "homes", "listings", "realty"},
		defaultBrand: "Premier Properties",
		tagline:      "Find your dream home",
		heroHeadline: func(location, _ string) string {
			if location != "" {
				return fmt.Sprintf("Premium Homes in %s", location)
			}
			return "Your Dream Home Awaits"
		},
		heroSub: func(_ string) string {
			return "Luxury homes, expert agents, and a seamless buying experience."
		},
	},
	{
		templateID:   "law-firm",
		keywords:     []string{"law", "legal", "attorney", "lawyer", "solicitor", "firm"},
		defaultBrand: "Sterling & Associates",
		tagline:      "Trusted legal counsel",
		heroHeadline: func(_, _ string) string { return "Experienced Legal Representation" },
		heroSub: func(_ string) string {
			return "Serving businesses and individuals with integrity and proven results."
		},
	},
	{
		templateID:   "ngo",
		keywords:     []string{"ngo", "nonprofit", "charity", "foundation", "donate", "volunteer"},
		defaultBrand: "Hope Foundation",
		tagline:      "Making a difference",
		heroHeadline: func(_, _ string) string { return "Together We Can Change Lives" },
		heroSub: func(_ string) string {
			return "Providing education, clean water, and healthcare to communities in need."
		},
	},
	{
		templateID:   "startup",
		keywords:     []string{"startup", "saas", "software", "tech", "app", "platform"},
		defaultBrand: "LaunchPad",
		tagline:      "Ship faster",
		heroHeadline: func(_, _ string) string { return "Launch Your Startup in Days, Not Months" },
		heroSub: func(_ string) string {
			return "Validate ideas, build landing pages, and acquire your first customers."
		},
	},
}

var knownLocations = []string{
	"London", "New York", "Paris", "Tokyo", "Dubai", "Sydney", "Singapore",
	"Berlin", "Toronto", "Mumbai", "Los Angeles", "Chicago", "San Francisco", "Boston", "Austin",
}

var inLocationRe = regexp.MustCompile(`(?i)\bin\s+([A-Za-z][A-Za-z\s.-]{1,40})`)

type Result struct {
	Config     map[string]interface{} `json:"config"`
	TemplateID string                 `json:"template_id"`
	Brand      string                 `json:"brand"`
	Location   string                 `json:"location,omitempty"`
	Summary    string                 `json:"summary"`
	JSON       string                 `json:"json"`
}

func GenerateFromDescription(description string) (*Result, error) {
	trimmed := strings.TrimSpace(description)
	if trimmed == "" {
		return nil, fmt.Errorf("please describe your business")
	}

	match := findBestMatch(trimmed)
	location := extractLocation(trimmed)
	brand := inferBrandName(trimmed, match, location)

	base, err := loadTemplate(match.templateID)
	if err != nil {
		return nil, err
	}

	config := customizeConfig(base, match, trimmed, location, brand)

	pretty, err := json.MarshalIndent(config, "", "  ")
	if err != nil {
		return nil, fmt.Errorf("failed to encode config")
	}

	summary := fmt.Sprintf("Generated a %s page for %s.", strings.ReplaceAll(match.templateID, "-", " "), brand)
	if location != "" {
		summary = fmt.Sprintf("Generated a %s page for %s in %s.", strings.ReplaceAll(match.templateID, "-", " "), brand, location)
	}

	return &Result{
		Config:     config,
		TemplateID: match.templateID,
		Brand:      brand,
		Location:   location,
		Summary:    summary,
		JSON:       string(pretty),
	}, nil
}

func loadTemplate(id string) (map[string]interface{}, error) {
	return templates.Load(id)
}

func deepClone(src map[string]interface{}) map[string]interface{} {
	data, _ := json.Marshal(src)
	var out map[string]interface{}
	_ = json.Unmarshal(data, &out)
	return out
}

func findBestMatch(description string) businessMatch {
	best := businessMatches[0]
	bestScore := -1

	for _, match := range businessMatches {
		score := scoreMatch(description, match)
		if score > bestScore {
			bestScore = score
			best = match
		}
	}

	if bestScore > 0 {
		return best
	}

	for _, match := range businessMatches {
		if match.templateID == "startup" {
			return match
		}
	}
	return businessMatches[0]
}

func scoreMatch(description string, match businessMatch) int {
	text := strings.ToLower(strings.TrimSpace(description))
	score := 0
	for _, keyword := range match.keywords {
		if strings.Contains(text, keyword) {
			if strings.Contains(keyword, " ") {
				score += 3
			} else {
				score++
			}
		}
	}
	return score
}

func extractLocation(description string) string {
	if m := inLocationRe.FindStringSubmatch(description); len(m) > 1 {
		return strings.Join(strings.Fields(strings.TrimSpace(m[1])), " ")
	}

	lower := strings.ToLower(description)
	for _, city := range knownLocations {
		if strings.Contains(lower, strings.ToLower(city)) {
			return city
		}
	}
	return ""
}

func inferBrandName(description string, match businessMatch, location string) string {
	cleaned := inLocationRe.ReplaceAllString(description, "")
	cleaned = regexp.MustCompile(`(?i)luxury|premium|best|top|local`).ReplaceAllString(cleaned, "")
	cleaned = strings.TrimSpace(cleaned)

	if len(cleaned) >= 3 && len(cleaned) <= 40 {
		words := strings.Fields(cleaned)
		for i, word := range words {
			if len(word) == 0 {
				continue
			}
			lower := strings.ToLower(word)
			words[i] = strings.ToUpper(lower[:1]) + lower[1:]
		}
		return strings.Join(words, " ")
	}

	if location != "" {
		switch match.templateID {
		case "coffee-shop":
			return location + " Coffee Co."
		case "travel":
			return "Grand " + location + " Hotel"
		default:
			parts := strings.Fields(match.defaultBrand)
			if len(parts) > 0 {
				return location + " " + parts[0]
			}
		}
	}

	return match.defaultBrand
}

func customizeConfig(
	base map[string]interface{},
	match businessMatch,
	description, location, brand string,
) map[string]interface{} {
	config := deepClone(base)
	config["template"] = match.templateID

	site, _ := config["site"].(map[string]interface{})
	if site == nil {
		site = map[string]interface{}{}
	}
	site["title"] = brand
	if location != "" {
		site["description"] = fmt.Sprintf("%s in %s", match.tagline, location)
	} else {
		site["description"] = match.tagline
	}
	config["site"] = site

	navbar, _ := config["navbar"].(map[string]interface{})
	if navbar == nil {
		navbar = map[string]interface{}{}
	}
	navbar["logo"] = brand
	if navbar["ctaText"] == nil {
		navbar["ctaText"] = "Get Started"
	}
	config["navbar"] = navbar

	hero, _ := config["hero"].(map[string]interface{})
	if hero == nil {
		hero = map[string]interface{}{}
	}
	hero["headline"] = match.heroHeadline(location, brand)
	hero["subheadline"] = match.heroSub(location)
	config["hero"] = hero

	footer, _ := config["footer"].(map[string]interface{})
	if footer == nil {
		footer = map[string]interface{}{}
	}
	footer["copyright"] = fmt.Sprintf("© 2026 %s. All rights reserved.", brand)
	config["footer"] = footer

	if location != "" {
		if testimonials, ok := config["testimonials"].([]interface{}); ok && len(testimonials) > 0 {
			if first, ok := testimonials[0].(map[string]interface{}); ok {
				first["message"] = fmt.Sprintf("Outstanding service in %s. Highly recommended!", location)
				testimonials[0] = first
				config["testimonials"] = testimonials
			}
		}
	}

	if match.templateID == "travel" && regexp.MustCompile(`(?i)hotel`).MatchString(description) {
		navbar["ctaText"] = "Book a Stay"
		hero["buttonText"] = "Reserve Your Suite"
		if pricing, ok := config["pricing"].([]interface{}); ok {
			if len(pricing) > 0 {
				if plan, ok := pricing[0].(map[string]interface{}); ok {
					plan["plan"] = "Standard Room"
					pricing[0] = plan
				}
			}
			if len(pricing) > 1 {
				if plan, ok := pricing[1].(map[string]interface{}); ok {
					plan["plan"] = "Luxury Suite"
					pricing[1] = plan
				}
			}
			config["pricing"] = pricing
		}
		config["navbar"] = navbar
		config["hero"] = hero
	}

	if regexp.MustCompile(`(?i)hospital`).MatchString(description) {
		navbar["ctaText"] = "Book Appointment"
		hero["buttonText"] = "Schedule Visit"
		config["navbar"] = navbar
		config["hero"] = hero
	}

	return config
}
