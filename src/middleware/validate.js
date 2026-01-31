
const { z } = require('zod');

const registerSchema = z.object({
    username: z.string().min(3, 'Username must be at least 3 characters'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    role: z.enum(['user', 'admin']).optional().default('user')
});

const loginSchema = z.object({
    username: z.string().nonempty('Username is required'),
    password: z.string().nonempty('Password is required')
});

const taskSchema = z.object({
    title: z.string().min(1, 'Title is required'),
    description: z.string().optional(),
    priority: z.enum(['low', 'medium', 'high']).optional(),
    deadline: z.string().optional(), // Could be fuller date validation
    category: z.string().optional()
});

const validate = (schema) => (req, res, next) => {
    try {
        // Parse verifies the data against the schema
        const result = schema.safeParse(req.body);
        if (!result.success) {
            // Return 400 with formatted errors
            return res.status(400).json({
                error: 'Validation failed',
                details: result.error.issues.map(i => ({
                    field: i.path.join('.'),
                    message: i.message
                }))
            });
        }
        // Replace body with validated data (strips unknown fields if strictly configured, 
        // but default zod.object() allows unknown? No, safeParse just validates. 
        // We can use parsed data or just body)
        // Here we just validate constraints.
        next();
    } catch (err) {
        next(err);
    }
};

module.exports = { validate, registerSchema, loginSchema, taskSchema };
