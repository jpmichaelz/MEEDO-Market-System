<?php

namespace App\Exceptions;

use Exception;

class BusinessException extends Exception
{
    protected $message;

    protected $code;

    protected $errors;

    public function __construct(string $message, int $code = 400, array $errors = [])
    {
        parent::__construct($message, $code);
        $this->errors = $errors;
    }

    /**
     * Get the exception's error information.
     */
    public function getErrors(): array
    {
        return $this->errors;
    }

    /**
     * Render the exception as an HTTP response.
     */
    public function render()
    {
        return response()->json([
            'message' => $this->getMessage(),
            'status' => 'business_error',
            'errors' => $this->errors,
            'code' => $this->getCode(),
        ], $this->getCode());
    }
}
