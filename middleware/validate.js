const Joi = require('joi');
const AppError = require('../utils/AppError');

const validate = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body, { abortEarly: false });
  if (error) {
    const message = error.details.map((d) => d.message).join('. ');
    return next(new AppError(message, 400));
  }
  next();
};

// ─── Schemas ────────────────────────────────────────────────────────────────

const registerSchema = Joi.object({
  username: Joi.string().min(3).max(30).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  role: Joi.string().valid('user', 'admin', 'super-admin'),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

const updateUserSchema = Joi.object({
  username: Joi.string().min(3).max(30),
  email: Joi.string().email(),
  password: Joi.string().min(6),
  role: Joi.string().valid('user', 'admin', 'super-admin'),
}).min(1);

const postSchema = Joi.object({
  title: Joi.string().min(3).max(200).required(),
  content: Joi.string().min(10).required(),
  group: Joi.string().hex().length(24),
});

const updatePostSchema = Joi.object({
  title: Joi.string().min(3).max(200),
  content: Joi.string().min(10),
}).min(1);

const groupSchema = Joi.object({
  name: Joi.string().min(3).max(100).required(),
  admins: Joi.array().items(Joi.string().hex().length(24)).min(1).required(),
  members: Joi.array().items(Joi.string().hex().length(24)),
});

const commentSchema = Joi.object({
  content: Joi.string().min(1).max(1000).required(),
});

module.exports = {
  validate,
  registerSchema,
  loginSchema,
  updateUserSchema,
  postSchema,
  updatePostSchema,
  groupSchema,
  commentSchema,
};
