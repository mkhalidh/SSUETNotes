const mongoose = require("mongoose");

const UniversitySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please add a university name"],
      unique: true,
      trim: true,
      maxlength: [100, "Name cannot exceed 100 characters"],
    },
    slug: {
      type: String,
      unique: true,
    },
    description: {
      type: String,
      required: [true, "Please add a description"],
      maxlength: [1000, "Description cannot exceed 1000 characters"],
    },
    location: {
      type: String,
      required: [true, "Please add a location"],
    },
    website: {
      type: String,
      match: [
        /https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)/,
        "Please use a valid URL with HTTP or HTTPS",
      ],
    },
    logoUrl: {
      type: String,
      default: null,
    },
    fields: [
      {
        name: {
          type: String,
          required: true,
        },
        description: String,
        semesters: [
          {
            name: {
              type: String,
              required: true,
            },
            subjects: [
              {
                name: {
                  type: String,
                  required: true,
                },
                description: String,
              },
            ],
          },
        ],
      },
    ],
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Custom slug generation function
function generateSlug(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')        // Replace spaces with -
    .replace(/[^\w\-]+/g, '')    // Remove all non-word chars
    .replace(/\-\-+/g, '-')      // Replace multiple - with single -
    .replace(/^-+/, '')          // Trim - from start of text
    .replace(/-+$/, '');         // Trim - from end of text
}

// Pre-save middleware to generate slug
UniversitySchema.pre('save', async function(next) {
  if (!this.isModified('name')) {
    return next();
  }
  
  try {
    let slug = generateSlug(this.name);
    let counter = 1;
    let originalSlug = slug;
    
    // Check if slug already exists
    while (await this.constructor.findOne({ slug: slug, _id: { $ne: this._id } })) {
      slug = `${originalSlug}-${counter}`;
      counter++;
    }
    
    this.slug = slug;
    next();
  } catch (error) {
    next(error);
  }
});

// Virtual for notes
UniversitySchema.virtual("notes", {
  ref: "Note",
  localField: "_id",
  foreignField: "university",
  justOne: false,
});

// Virtual for videos
UniversitySchema.virtual("videos", {
  ref: "Video",
  localField: "_id",
  foreignField: "university",
  justOne: false,
});

module.exports = mongoose.model("University", UniversitySchema);
